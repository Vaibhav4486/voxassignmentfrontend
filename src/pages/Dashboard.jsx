import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Plus, RefreshCw } from 'lucide-react';
import AttentionList from '../components/dashboard/AttentionList';
import CategoryBars from '../components/dashboard/CategoryBars';
import KpiCard from '../components/dashboard/KpiCard';
import PriorityDonut from '../components/dashboard/PriorityDonut';
import WorkloadList from '../components/dashboard/WorkloadList';
import { DataBoundary, EmptyState, ErrorState, Skeleton } from '../components/ui/States';
import { useAuth } from '../context/AuthContext';
import { dashboardApi } from '../api/dashboard.api';
import { ticketsApi } from '../api/tickets.api';
import { useFetch } from '../hooks/useFetch';
import { useNow } from '../hooks/useNow';
import { timeAgo } from '../lib/format';
import { isFinished, slaLeftMs, slaState } from '../lib/sla';

const SUBTITLE = {
  MANAGER: 'Counts by status, SLA health and who is overloaded.',
  AGENT: 'Your queue at a glance.',
  EMPLOYEE: 'Where the helpdesk stands right now.',
};

export default function Dashboard() {
  const { user } = useAuth();
  const isManager = user.role === 'MANAGER';
  const canCreate = user.role !== 'AGENT';
  const now = useNow(30_000);

  const summary = useFetch(() => dashboardApi.summary(), [], { pollMs: 30_000 });
  const workloads = useFetch(() => dashboardApi.agentWorkloads(), [], { enabled: isManager, pollMs: 30_000 });
  const tickets = useFetch(() => ticketsApi.list({ size: 50 }), [], { pollMs: 30_000 });
  const [spin, setSpin] = useState(false);

  // "Needs attention" is derived on the client: the server scheduler only flags
  // breaches every 30 minutes, so we also compare the clock ourselves.
  const attention = useMemo(
    () =>
      (tickets.data?.content ?? [])
        .filter((t) => !isFinished(t) && ['BREACHED', 'AT_RISK'].includes(slaState(t, now)))
        .sort((a, b) => slaLeftMs(a, now) - slaLeftMs(b, now))
        .slice(0, 5),
    [tickets.data, now]
  );

  const refresh = async () => {
    setSpin(true);
    await Promise.all([summary.refresh(), tickets.refresh(), isManager ? workloads.refresh() : null]);
    setTimeout(() => setSpin(false), 400);
  };

  const s = summary.data;
  const kpis = s
    ? [
        { label: 'Open', value: s.totalOpen, tone: 'open', to: '/tickets?status=OPEN' },
        { label: 'Assigned', value: s.totalAssigned, tone: 'assigned', to: '/tickets?status=ASSIGNED' },
        { label: 'In progress', value: s.totalInProgress, tone: 'progress', to: '/tickets?status=IN_PROGRESS' },
        { label: 'Resolved', value: s.totalResolved, tone: 'resolved', to: '/tickets?status=RESOLVED' },
        { label: 'Closed', value: s.totalClosed, tone: 'closed', to: '/tickets?status=CLOSED' },
        { label: 'SLA breached', value: s.totalSLABreached, tone: 'breach', pulse: s.totalSLABreached > 0, to: '/tickets' },
      ]
    : [];

  return (
    <>
      <header className="page-head">
        <div>
          <h1>Dashboard</h1>
          <p className="muted">{SUBTITLE[user.role]}</p>
        </div>
        <div className="head-actions">
          <button className="chip-btn" onClick={refresh} title="Refresh now">
            <RefreshCw size={14} className={spin ? 'spin' : ''} />
            {summary.updatedAt ? `Updated ${timeAgo(summary.updatedAt)}` : 'Refresh'}
          </button>
          {canCreate && (
            <Link to="/tickets/new" className="btn btn-primary">
              <Plus size={16} /> New ticket
            </Link>
          )}
        </div>
      </header>

      {summary.error ? (
        <ErrorState message={summary.error.message} onRetry={summary.refetch} />
      ) : (
        <>
          <section className="kpi-grid">
            {summary.loading
              ? Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton kpi-skel" />)
              : kpis.map((k, i) => <KpiCard key={k.label} index={i} {...k} />)}
          </section>

          <section className="grid-2">
            <div className="card">
              <h2 className="card-title">By priority</h2>
              {summary.loading ? <Skeleton rows={3} /> : <PriorityDonut data={s.ticketsByPriority} />}
            </div>
            <div className="card">
              <h2 className="card-title">By category</h2>
              {summary.loading ? <Skeleton rows={4} height={22} /> : <CategoryBars data={s.ticketsByCategory} />}
            </div>
          </section>

          <section className={isManager ? 'grid-2' : ''}>
            {isManager && (
              <div className="card">
                <h2 className="card-title">Agent workload · least loaded first</h2>
                <DataBoundary
                  loading={workloads.loading}
                  error={workloads.error}
                  onRetry={workloads.refetch}
                  skeleton={<Skeleton rows={3} height={26} />}
                >
                  <WorkloadList agents={workloads.data ?? []} />
                </DataBoundary>
              </div>
            )}

            <div className={`card ${attention.length ? 'card-alert' : ''}`}>
              <h2 className="card-title">Needs attention</h2>
              <DataBoundary
                loading={tickets.loading}
                error={tickets.error}
                onRetry={tickets.refetch}
                skeleton={<Skeleton rows={3} />}
                empty={attention.length === 0}
                emptyState={<EmptyState icon={CheckCircle2} title="All clear" text="No ticket is breached or close to its SLA deadline." />}
              >
                <AttentionList tickets={attention} now={now} />
              </DataBoundary>
            </div>
          </section>
        </>
      )}
    </>
  );
}
