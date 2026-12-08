import { useState } from 'react';
import { Eye, EyeOff, Plus, UserPlus, Users } from 'lucide-react';
import { loadTone } from '../components/dashboard/WorkloadList';
import Avatar from '../components/ui/Avatar';
import Modal from '../components/ui/Modal';
import { DataBoundary, EmptyState, Skeleton, Spinner } from '../components/ui/States';
import { dashboardApi } from '../api/dashboard.api';
import { usersApi } from '../api/users.api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useFetch } from '../hooks/useFetch';
import { timeAgo } from '../lib/format';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function AddMemberModal({ onClose, onCreated }) {
  const toast = useToast();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'AGENT' });
  const [showPw, setShowPw] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async () => {
    if (!form.name.trim()) return setError('Name is required');
    if (!EMAIL_RE.test(form.email.trim())) return setError('Enter a valid email address');
    if (form.password.length < 6) return setError('Temporary password must be at least 6 characters');
    setBusy(true);
    setError('');
    try {
      const u = await usersApi.create({ ...form, name: form.name.trim(), email: form.email.trim() });
      toast.success(`${u.name} added as ${u.role.toLowerCase()}`);
      onCreated();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <Modal
      title="Add team member"
      onClose={busy ? () => {} : onClose}
      footer={
        <>
          <button className="btn btn-ghost" onClick={onClose} disabled={busy}>
            Cancel
          </button>
          <button className="btn btn-primary" onClick={submit} disabled={busy}>
            {busy ? <Spinner /> : <UserPlus size={16} />} Add member
          </button>
        </>
      }
    >
      <div className="field">
        <label htmlFor="m-name">Full name</label>
        <div className="input-wrap">
          <input id="m-name" value={form.name} onChange={set('name')} placeholder="Arjun Sharma" autoFocus />
        </div>
      </div>
      <div className="field">
        <label htmlFor="m-email">Work email</label>
        <div className="input-wrap">
          <input id="m-email" type="email" value={form.email} onChange={set('email')} placeholder="arjun@company.com" />
        </div>
      </div>
      <div className="field">
        <label htmlFor="m-pass">Temporary password</label>
        <div className="input-wrap">
          <input
            id="m-pass"
            type={showPw ? 'text' : 'password'}
            value={form.password}
            onChange={set('password')}
            placeholder="At least 6 characters"
            autoComplete="new-password"
          />
          <button type="button" className="icon-btn" onClick={() => setShowPw((s) => !s)} aria-label={showPw ? 'Hide password' : 'Show password'}>
            {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
      </div>
      <div className="field">
        <label>Role</label>
        <div className="role-pick two">
          {['AGENT', 'MANAGER'].map((r) => (
            <button type="button" key={r} className={form.role === r ? 'on' : ''} onClick={() => setForm((f) => ({ ...f, role: r }))}>
              {r.charAt(0) + r.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
      </div>
      {error && (
        <div className="banner banner-error" role="alert">
          {error}
        </div>
      )}
    </Modal>
  );
}

export default function Team() {
  const { user } = useAuth();
  const toast = useToast();
  const [adding, setAdding] = useState(false);
  const workloads = useFetch(() => dashboardApi.agentWorkloads(), [], { pollMs: 30_000 });
  const users = useFetch(() => usersApi.list(), []);
  const agents = workloads.data ?? [];
  const max = Math.max(1, ...agents.map((a) => a.activeTicketCount));

  const toggleActive = async (u) => {
    try {
      await usersApi.setActive(u.id, !u.active);
      toast.success(`${u.name} ${u.active ? 'deactivated' : 'activated'}`);
      users.refresh();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const created = () => {
    setAdding(false);
    users.refresh();
    workloads.refresh();
  };

  return (
    <>
      <header className="page-head">
        <div>
          <h1>Team</h1>
          <p className="muted">New tickets go to the active agent with the fewest open tickets. Ties go to whoever has been idle longest.</p>
        </div>
        {user?.role === 'MANAGER' && (
          <button className="btn btn-primary" onClick={() => setAdding(true)}>
            <Plus size={16} /> Add team member
          </button>
        )}
      </header>

      <h2 className="card-title">Agent workload</h2>
      <DataBoundary
        loading={workloads.loading}
        error={workloads.error}
        onRetry={workloads.refetch}
        skeleton={<Skeleton rows={3} height={72} />}
        empty={agents.length === 0}
        emptyState={<EmptyState icon={Users} title="No agents yet" text='Use "Add team member" to create your first agent.' />}
      >
        <div className="team-grid">
          {agents.map((a, i) => (
            <div className="card agent-card" key={a.agentId} style={{ animationDelay: `${i * 50}ms` }}>
              <div className="agent-top">
                <Avatar name={a.agentName} size={40} />
                <div className="grow">
                  <strong>{a.agentName}</strong>
                  <span className="muted small">{a.lastAssignedAt ? `Last assigned ${timeAgo(a.lastAssignedAt)}` : 'Never assigned'}</span>
                </div>
                <span className={`load-chip load-${loadTone(a.activeTicketCount)}`}>{a.activeTicketCount} active</span>
              </div>
              <div className="bar-track">
                <div className={`bar-fill load-${loadTone(a.activeTicketCount)}`} style={{ width: `${(a.activeTicketCount / max) * 100}%` }} />
              </div>
            </div>
          ))}
        </div>
      </DataBoundary>

      {user?.role === 'MANAGER' && (
        <>
          <h2 className="card-title users-title">All users</h2>
          <div className="card table-card">
            <DataBoundary loading={users.loading} error={users.error} onRetry={users.refetch} skeleton={<Skeleton rows={4} height={48} />}>
              <ul className="users">
                {(users.data ?? []).map((u) => (
                  <li key={u.id} className={u.active ? '' : 'inactive'}>
                    <Avatar name={u.name} size={30} />
                    <div className="grow">
                      <strong>{u.name}</strong>
                      <span className="muted small">{u.email}</span>
                    </div>
                    <span className={`role-chip role-${u.role}`}>{u.role}</span>
                    <button
                      className="btn btn-ghost btn-sm"
                      onClick={() => toggleActive(u)}
                      disabled={u.id === user.id}
                      title={u.id === user.id ? 'You cannot deactivate yourself' : ''}
                    >
                      {u.active ? 'Deactivate' : 'Activate'}
                    </button>
                  </li>
                ))}
              </ul>
            </DataBoundary>
          </div>
        </>
      )}

      {adding && <AddMemberModal onClose={() => setAdding(false)} onCreated={created} />}
    </>
  );
}