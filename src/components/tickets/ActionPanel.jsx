import { useState } from 'react';
import { ArrowRight, Check, RotateCcw, UserPlus } from 'lucide-react';
import { dashboardApi } from '../../api/dashboard.api';
import { useFetch } from '../../hooks/useFetch';
import { statusLabel } from '../../lib/constants';
import { allowedActions, canAssign } from '../../lib/stateMachine';
import { loadTone } from '../dashboard/WorkloadList';
import Avatar from '../ui/Avatar';
import Modal from '../ui/Modal';
import { DataBoundary, Skeleton, Spinner } from '../ui/States';

const ICONS = { primary: ArrowRight, success: Check, warn: RotateCcw, ghost: Check };

function ReasonModal({ action, onCancel, onConfirm }) {
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const go = async () => {
    setBusy(true);
    await onConfirm(action.to, reason.trim());
  };
  return (
    <Modal
      title={action.label}
      onClose={busy ? () => {} : onCancel}
      footer={
        <>
          <button className="btn btn-ghost" onClick={onCancel} disabled={busy}>
            Cancel
          </button>
          <button className={`btn btn-${action.kind === 'warn' ? 'warn' : action.kind === 'success' ? 'success' : 'primary'}`} onClick={go} disabled={busy}>
            {busy ? <Spinner /> : null} Confirm
          </button>
        </>
      }
    >
      <p className="muted small">
        Move this ticket to <strong>{statusLabel(action.to)}</strong>. Add a note for the audit trail (optional).
      </p>
      <textarea
        className="plain-textarea"
        rows={3}
        autoFocus
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        placeholder="e.g. Investigating VPN gateway"
        maxLength={250}
      />
    </Modal>
  );
}

function AssignModal({ ticket, onCancel, onConfirm }) {
  const agents = useFetch(() => dashboardApi.agentWorkloads(), []);
  const [picked, setPicked] = useState(null);
  const [busy, setBusy] = useState(false);
  const go = async () => {
    setBusy(true);
    await onConfirm(picked);
    setBusy(false);
  };
  return (
    <Modal
      title={ticket.assignedAgentName ? 'Reassign agent' : 'Assign agent'}
      onClose={busy ? () => {} : onCancel}
      footer={
        <>
          <button className="btn btn-ghost" onClick={onCancel} disabled={busy}>
            Cancel
          </button>
          <button className="btn btn-primary" onClick={go} disabled={!picked || busy}>
            {busy ? <Spinner /> : null} Assign
          </button>
        </>
      }
    >
      <DataBoundary
        loading={agents.loading}
        error={agents.error}
        onRetry={agents.refetch}
        skeleton={<Skeleton rows={3} height={46} />}
        empty={!agents.data?.length}
        emptyState={<p className="muted">No agents found. Register a user with the Agent role first.</p>}
      >
        <ul className="agent-list">
          {(agents.data ?? []).map((a) => {
            const current = a.agentName === ticket.assignedAgentName;
            return (
              <li key={a.agentId}>
                <button
                  type="button"
                  className={`agent-opt ${picked === a.agentId ? 'on' : ''}`}
                  onClick={() => setPicked(a.agentId)}
                  disabled={current}
                >
                  <Avatar name={a.agentName} size={30} />
                  <span className="grow">
                    <strong>{a.agentName}</strong>
                    {current && <span className="muted small"> · current</span>}
                  </span>
                  <span className={`load-chip load-${loadTone(a.activeTicketCount)}`}>{a.activeTicketCount} active</span>
                </button>
              </li>
            );
          })}
        </ul>
      </DataBoundary>
    </Modal>
  );
}

export default function ActionPanel({ ticket, user, onStatus, onAssign }) {
  const [modal, setModal] = useState(null); // { type: 'status', action } | { type: 'assign' }
  const actions = allowedActions(ticket, user);
  const assignable = canAssign(ticket, user);

  return (
    <div className="card">
      <h2 className="card-title">Actions</h2>

      <div className="action-stack">
        {actions.map((a) => {
          const Icon = ICONS[a.kind] || Check;
          return (
            <button key={a.to} className={`btn btn-${a.kind} btn-block`} onClick={() => setModal({ type: 'status', action: a })}>
              <Icon size={16} /> {a.label}
            </button>
          );
        })}
        {assignable && (
          <button className="btn btn-ghost btn-block" onClick={() => setModal({ type: 'assign' })}>
            <UserPlus size={16} /> {ticket.assignedAgentName ? 'Reassign agent' : 'Assign agent'}
          </button>
        )}
        {!actions.length && !assignable && (
          <p className="muted small">
            {ticket.status === 'CLOSED' ? 'This ticket is closed and read-only.' : 'No actions available for you on this ticket right now.'}
          </p>
        )}
      </div>

      {modal?.type === 'status' && (
        <ReasonModal
          action={modal.action}
          onCancel={() => setModal(null)}
          onConfirm={async (to, reason) => {
            await onStatus(to, reason);
            setModal(null);
          }}
        />
      )}
      {modal?.type === 'assign' && (
        <AssignModal
          ticket={ticket}
          onCancel={() => setModal(null)}
          onConfirm={async (agentId) => {
            const ok = await onAssign(agentId);
            if (ok) setModal(null);
          }}
        />
      )}
    </div>
  );
}
