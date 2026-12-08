import { Link } from 'react-router-dom';
import Avatar from '../ui/Avatar';
import { CategoryTag, PriorityBadge, SlaPill, StatusBadge } from '../ui/Badges';

export default function TicketRow({ ticket: t, now, index }) {
  return (
    <Link to={`/tickets/${t.id}`} className="trow" style={{ '--i': index }}>
      <span className="mono ticket-no c-no">{t.ticketNumber}</span>
      <span className="c-title">
        <strong>{t.title}</strong>
        <CategoryTag category={t.category} />
      </span>
      <span className="c-pri">
        <PriorityBadge priority={t.priority} />
      </span>
      <span className="c-status">
        <StatusBadge status={t.status} />
      </span>
      <span className="c-assignee">
        {t.assignedAgentName ? (
          <>
            <Avatar name={t.assignedAgentName} size={24} />
            <span>{t.assignedAgentName}</span>
          </>
        ) : (
          <span className="muted">Unassigned</span>
        )}
      </span>
      <span className="c-sla">
        <SlaPill ticket={t} now={now} />
      </span>
    </Link>
  );
}
