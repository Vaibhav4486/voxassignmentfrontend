import { Link, useParams } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import ActionPanel from '../components/tickets/ActionPanel';
import AuditTimeline from '../components/tickets/AuditTimeline';
import CommentSection from '../components/tickets/CommentSection';
import SlaRing from '../components/tickets/SlaRing';
import StatusStepper from '../components/tickets/StatusStepper';
import { CategoryTag, PriorityBadge, StatusBadge } from '../components/ui/Badges';
import { EmptyState, ErrorState, Skeleton } from '../components/ui/States';
import { ticketsApi } from '../api/tickets.api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useFetch } from '../hooks/useFetch';
import { useNow } from '../hooks/useNow';
import { statusLabel } from '../lib/constants';
import { fmtDateTime } from '../lib/format';

function Meta({ ticket }) {
  const rows = [
    ['Created by', ticket.createdByName],
    ['Assignee', ticket.assignedAgentName || 'Unassigned'],
    ['Category', <CategoryTag key="c" category={ticket.category} />],
    ['Created', fmtDateTime(ticket.createdAt)],
    ['SLA due', fmtDateTime(ticket.slaDeadline)],
  ];
  if (ticket.resolvedAt) rows.push(['Resolved', fmtDateTime(ticket.resolvedAt)]);
  if (ticket.closedAt) rows.push(['Closed', fmtDateTime(ticket.closedAt)]);
  return (
    <dl className="card meta">
      {rows.map(([k, v]) => (
        <div key={k}>
          <dt>{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function TicketDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const toast = useToast();

  const ticketQ = useFetch(() => ticketsApi.get(id), [id]);
  const ticket = ticketQ.data;
  const historyQ = useFetch(() => ticketsApi.history(id), [id], { enabled: !!ticket });
  const commentsQ = useFetch(() => ticketsApi.comments(id), [id], { enabled: !!ticket });
  const now = useNow(1000); // SLA ring ticks every second

  // Status change: flip the badge immediately, roll back if the server says no.
  const changeStatus = async (to, reason) => {
    const before = ticket;
    ticketQ.setData({ ...before, status: to });
    try {
      const updated = await ticketsApi.setStatus(id, to, reason);
      ticketQ.setData(updated);
      historyQ.refresh();
      toast.success(`Ticket moved to ${statusLabel(to)}`);
    } catch (err) {
      ticketQ.setData(before);
      toast.error(err.message);
    }
  };

  // PATCH /assign only returns { success, message }, so refetch ticket + history.
  const assign = async (agentId) => {
    try {
      const res = await ticketsApi.assign(id, agentId);
      toast.success(res?.message || 'Ticket assigned');
      await Promise.all([ticketQ.refresh(), historyQ.refresh()]);
      return true;
    } catch (err) {
      toast.error(err.message);
      return false;
    }
  };

  if (ticketQ.loading && !ticket) {
    return (
      <div className="detail-skel">
        <Skeleton rows={1} height={36} />
        <Skeleton rows={1} height={90} />
        <Skeleton rows={4} height={70} />
      </div>
    );
  }

  if (ticketQ.error && !ticket) {
    const denied = /access denied|not found/i.test(ticketQ.error.message);
    return denied ? (
      <EmptyState
        icon={ShieldAlert}
        title={/not found/i.test(ticketQ.error.message) ? 'Ticket not found' : 'Access denied'}
        text={ticketQ.error.message}
        action={
          <Link to="/tickets" className="btn btn-primary">
            Back to tickets
          </Link>
        }
      />
    ) : (
      <ErrorState message={ticketQ.error.message} onRetry={ticketQ.refetch} />
    );
  }

  if (!ticket) return null;

  return (
    <>
      <header className="detail-head">
        <div>
          <div className="crumbs">
            <Link to="/tickets">Tickets</Link> / <span className="mono ticket-no">{ticket.ticketNumber}</span>
          </div>
          <h1>{ticket.title}</h1>
        </div>
        <div className="row-gap">
          <PriorityBadge priority={ticket.priority} />
          <StatusBadge status={ticket.status} />
        </div>
      </header>

      <div className="card stepper-card">
        <StatusStepper status={ticket.status} />
      </div>

      <div className="card desc-card">
        <h2 className="card-title">Description</h2>
        <p>{ticket.description}</p>
      </div>

      <div className="detail-grid">
        <div className="d-side">
          <SlaRing ticket={ticket} now={now} />
          <ActionPanel ticket={ticket} user={user} onStatus={changeStatus} onAssign={assign} />
          <Meta ticket={ticket} />
        </div>
        <div className="d-comments">
          <CommentSection ticketId={id} user={user} query={commentsQ} />
        </div>
        <div className="d-history">
          <AuditTimeline query={historyQ} />
        </div>
      </div>
    </>
  );
}
