import { History } from 'lucide-react';
import { fmtDateTime } from '../../lib/format';
import { statusLabel } from '../../lib/constants';
import { DataBoundary, EmptyState, Skeleton } from '../ui/States';

const FIELD = { status: 'status', assignedAgent: 'assigned agent', slaBreached: 'SLA breached' };

function Value({ field, value }) {
  if (value === null || value === undefined || value === '') return <span className="muted">—</span>;
  if (field === 'status') return <span className={`v-status st-${value}`}>{statusLabel(value)}</span>;
  return <strong>{String(value)}</strong>;
}

export default function AuditTimeline({ query }) {
  // backend returns oldest first; show newest on top
  const items = [...(query.data ?? [])].reverse();
  return (
    <div className="card col-card">
      <h2 className="card-title">Audit history · {items.length}</h2>
      <div className="scroll-area">
        <DataBoundary
          loading={query.loading}
          error={query.error}
          onRetry={query.refetch}
          skeleton={<Skeleton rows={4} />}
          empty={items.length === 0}
          emptyState={<EmptyState icon={History} title="No history yet" />}
        >
          <ol className="timeline">
            {items.map((h) => (
              <li key={h.id} className={`tl-item f-${h.fieldChanged}`}>
                <span className="tl-dot" />
                <div className="tl-head">
                  <strong>{h.changedByName || 'System'}</strong>
                  <span className="muted small">{fmtDateTime(h.timestamp)}</span>
                </div>
                <div className="tl-change">
                  <span className="muted">{FIELD[h.fieldChanged] || h.fieldChanged}</span> <Value field={h.fieldChanged} value={h.oldValue} />
                  <span className="muted"> → </span>
                  <Value field={h.fieldChanged} value={h.newValue} />
                </div>
                {h.changeReason && <div className="tl-reason">“{h.changeReason}”</div>}
              </li>
            ))}
          </ol>
        </DataBoundary>
      </div>
    </div>
  );
}
