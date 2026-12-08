import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertTriangle, ArrowRight, Clock, UserCheck } from 'lucide-react';
import { PriorityBadge, StatusBadge } from '../components/ui/Badges';
import { Spinner } from '../components/ui/States';
import { ticketsApi } from '../api/tickets.api';
import { useNow } from '../hooks/useNow';
import { useToast } from '../context/ToastContext';
import { CATEGORIES, DESC_MAX, PRIORITIES, SLA_HOURS, TITLE_MAX, categoryLabel } from '../lib/constants';
import { fmtDueLong } from '../lib/format';

function validate(f) {
  const e = {};
  if (!f.title.trim()) e.title = 'Title is required';
  else if (f.title.length > TITLE_MAX) e.title = `Title must be ${TITLE_MAX} characters or fewer`;
  if (!f.description.trim()) e.description = 'Description is required';
  else if (f.description.length > DESC_MAX) e.description = `Description must be ${DESC_MAX} characters or fewer`;
  if (!f.category) e.category = 'Choose a category';
  return e;
}

const counterClass = (n, max) => (n > max ? 'count over' : n >= max * 0.9 ? 'count warn' : 'count');

export default function NewTicket() {
  const navigate = useNavigate();
  const toast = useToast();
  const now = useNow(30_000);

  const [form, setForm] = useState({ title: '', description: '', category: '', priority: 'MEDIUM' });
  const [touched, setTouched] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');
  const [created, setCreated] = useState(null);

  const errors = validate(form);
  const show = (k) => touched[k] && errors[k];
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const blur = (k) => () => setTouched((t) => ({ ...t, [k]: true }));

  const hours = SLA_HOURS[form.priority];
  const due = now + hours * 3_600_000;

  const submit = async (e) => {
    e.preventDefault();
    setTouched({ title: true, description: true, category: true });
    setServerError('');
    if (Object.keys(errors).length || submitting) return;
    setSubmitting(true); // also locks against double submit
    try {
      const t = await ticketsApi.create({
        title: form.title.trim(),
        description: form.description.trim(),
        category: form.category,
        priority: form.priority,
      });
      setCreated(t);
      toast.success(`${t.ticketNumber} created`);
    } catch (err) {
      setServerError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const reset = () => {
    setCreated(null);
    setForm({ title: '', description: '', category: '', priority: 'MEDIUM' });
    setTouched({});
  };

  if (created) {
    return (
      <div className="success-panel">
        <svg viewBox="0 0 52 52" className="check-draw" aria-hidden="true">
          <circle cx="26" cy="26" r="24" className="check-circle" />
          <path d="M15 27l8 8 14-16" className="check-path" />
        </svg>
        <h1>Ticket created</h1>
        <p className="mono ticket-no big">{created.ticketNumber}</p>
        <p className="assigned-line">
          {created.assignedAgentName ? (
            <>
              <UserCheck size={16} /> Assigned to <strong>{created.assignedAgentName}</strong>
            </>
          ) : (
            <>
              <Clock size={16} /> Waiting for an agent
            </>
          )}
        </p>
        <div className="row-gap center">
          <button className="btn btn-primary" onClick={() => navigate(`/tickets/${created.id}`)}>
            Open ticket <ArrowRight size={16} />
          </button>
          <button className="btn btn-ghost" onClick={reset}>
            Raise another
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <header className="page-head">
        <div>
          <h1>New ticket</h1>
          <p className="muted">Describe the problem. The deadline starts the moment you submit.</p>
        </div>
      </header>

      <form className="new-grid" onSubmit={submit} noValidate>
        <div className="card form-card">
          <div className="field">
            <div className="label-row">
              <label htmlFor="title">Title</label>
              <span className={counterClass(form.title.length, TITLE_MAX)}>
                {form.title.length} / {TITLE_MAX}
              </span>
            </div>
            <div className={`input-wrap ${show('title') ? 'invalid' : ''}`}>
              <input id="title" value={form.title} onChange={set('title')} onBlur={blur('title')} placeholder="e.g. VPN drops every 10 minutes" />
            </div>
            {show('title') && <span className="field-error">{errors.title}</span>}
          </div>

          <div className="field">
            <div className="label-row">
              <label htmlFor="description">Description</label>
              <span className={counterClass(form.description.length, DESC_MAX)}>
                {form.description.length} / {DESC_MAX}
              </span>
            </div>
            <div className={`input-wrap ${show('description') ? 'invalid' : ''}`}>
              <textarea
                id="description"
                rows={5}
                value={form.description}
                onChange={set('description')}
                onBlur={blur('description')}
                placeholder="What happened, since when, and what have you tried?"
              />
            </div>
            {show('description') && <span className="field-error">{errors.description}</span>}
          </div>

          <div className="field">
            <label>Category</label>
            <div className="pill-group" role="radiogroup" aria-label="Category">
              {CATEGORIES.map((c) => (
                <button
                  type="button"
                  key={c}
                  role="radio"
                  aria-checked={form.category === c}
                  className={`pill ${form.category === c ? 'on' : ''}`}
                  onClick={() => {
                    setForm((f) => ({ ...f, category: c }));
                    setTouched((t) => ({ ...t, category: true }));
                  }}
                >
                  {categoryLabel(c)}
                </button>
              ))}
            </div>
            {show('category') && <span className="field-error">{errors.category}</span>}
          </div>

          <div className="field">
            <label>Priority</label>
            <div className="prio-grid" role="radiogroup" aria-label="Priority">
              {PRIORITIES.map((p) => (
                <button
                  type="button"
                  key={p}
                  role="radio"
                  aria-checked={form.priority === p}
                  className={`prio-card pr-${p} ${form.priority === p ? 'on' : ''}`}
                  onClick={() => setForm((f) => ({ ...f, priority: p }))}
                >
                  <span className="prio-name">{p.charAt(0) + p.slice(1).toLowerCase()}</span>
                  <span className="prio-hours mono">{SLA_HOURS[p]} h</span>
                  <span className="prio-sub">to resolve</span>
                </button>
              ))}
            </div>
          </div>

          {serverError && (
            <div className="banner banner-error" role="alert">
              <AlertTriangle size={16} /> {serverError}
            </div>
          )}

          <div className="form-actions">
            <Link to="/tickets" className="btn btn-ghost">
              Cancel
            </Link>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? (
                <>
                  <Spinner /> Creating
                </>
              ) : (
                <>
                  Create ticket <ArrowRight size={16} />
                </>
              )}
            </button>
          </div>
        </div>

        <aside className="side-stack">
          <div className="card preview">
            <h2 className="card-title">Live preview</h2>
            <div className="mono ticket-no">New ticket</div>
            <div className="preview-title">{form.title.trim() || 'Your ticket title'}</div>
            <div className="row-gap">
              <PriorityBadge priority={form.priority} />
              <StatusBadge status="OPEN" />
            </div>
            <div className="due-box">
              <span className="muted small">SLA due</span>
              <div className="due-row">
                <strong>{fmtDueLong(due)}</strong>
                <span className="mono due-plus">+{hours}h 00m</span>
              </div>
            </div>
          </div>

          <div className="card">
            <h2 className="card-title">What happens next</h2>
            <ol className="steps">
              <li>
                <span className="step-n">1</span>
                <div>
                  <strong>Ticket created as OPEN</strong>
                  <span className="muted small">a status history entry is written</span>
                </div>
              </li>
              <li>
                <span className="step-n">2</span>
                <div>
                  <strong>Auto-assigned</strong>
                  <span className="muted small">fewest active tickets · tie goes to the longest idle agent</span>
                </div>
              </li>
              <li>
                <span className="step-n">3</span>
                <div>
                  <strong>SLA clock starts</strong>
                  <span className="muted small">deadline = now + priority hours</span>
                </div>
              </li>
            </ol>
          </div>
        </aside>
      </form>
    </>
  );
}
