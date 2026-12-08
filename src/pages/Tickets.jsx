import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Filter, Inbox, Plus, Search, SearchX, Users, X } from 'lucide-react';
import Pagination from '../components/tickets/Pagination';
import TicketRow from '../components/tickets/TicketRow';
import { DataBoundary, EmptyState, Skeleton } from '../components/ui/States';
import { dashboardApi } from '../api/dashboard.api';
import { ticketsApi } from '../api/tickets.api';
import { useAuth } from '../context/AuthContext';
import { useDebounce } from '../hooks/useDebounce';
import { useFetch } from '../hooks/useFetch';
import { useNow } from '../hooks/useNow';
import { PAGE_SIZE, PRIORITIES, STATUSES, statusLabel } from '../lib/constants';

export default function Tickets() {
  const { user } = useAuth();
  const isManager = user.role === 'MANAGER';
  const now = useNow(60_000);

  const [sp, setSp] = useSearchParams();
  const status = sp.get('status') || '';
  const priority = sp.get('priority') || '';
  const assignee = sp.get('assignee') || '';
  const q = sp.get('q') || '';
  const page = Math.max(0, Number(sp.get('page') || 0));

  const update = (patch) => {
    const next = new URLSearchParams(sp);
    Object.entries(patch).forEach(([k, v]) => {
      if (v === '' || v == null || v === 0) next.delete(k);
      else next.set(k, String(v));
    });
    setSp(next, { replace: true });
  };

  // 400ms debounced search -> ?q=
  const [search, setSearch] = useState(q);
  const debounced = useDebounce(search, 400);
  useEffect(() => {
    if (debounced.trim() !== q) update({ q: debounced.trim(), page: 0 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);

  const clearFilters = () => {
    setSearch('');
    setSp({}, { replace: true });
  };

  const filtersActive = !!(status || priority || assignee || q);

  // MANAGER: the backend filters + paginates. EMPLOYEE / AGENT: the backend ignores
  // filters for them, so we load their (small) list once and filter/paginate here.
  const { data, loading, error, refetch } = useFetch(
    () =>
      isManager
        ? ticketsApi.list({ page, size: PAGE_SIZE, status, priority, assigneeId: assignee, search: q })
        : ticketsApi.list({ page: 0, size: 200 }),
    isManager ? [page, status, priority, assignee, q] : [],
    { pollMs: 30_000 }
  );

  const agents = useFetch(() => dashboardApi.agentWorkloads(), [], { enabled: isManager });

  const { rows, total, totalPages } = useMemo(() => {
    if (!data) return { rows: [], total: 0, totalPages: 0 };
    if (isManager) return { rows: data.content, total: data.totalElements, totalPages: data.totalPages };
    const needle = q.toLowerCase();
    const filtered = data.content.filter(
      (t) =>
        (!status || t.status === status) &&
        (!priority || t.priority === priority) &&
        (!needle || `${t.title} ${t.description}`.toLowerCase().includes(needle))
    );
    return {
      rows: filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE),
      total: filtered.length,
      totalPages: Math.ceil(filtered.length / PAGE_SIZE),
    };
  }, [data, isManager, status, priority, q, page]);

  const emptyState = filtersActive ? (
    <EmptyState
      icon={SearchX}
      title={q ? `No tickets match “${q}”` : 'No tickets match these filters'}
      text="Try a different search or clear the filters."
      action={
        <button className="btn btn-ghost" onClick={clearFilters}>
          Clear filters
        </button>
      }
    />
  ) : user.role === 'EMPLOYEE' ? (
    <EmptyState
      icon={Inbox}
      title="You haven’t raised any tickets yet"
      text="When something breaks, raise a ticket and we’ll route it to the right agent."
      action={
        <Link to="/tickets/new" className="btn btn-primary">
          <Plus size={16} /> Create your first ticket
        </Link>
      }
    />
  ) : user.role === 'AGENT' ? (
    <EmptyState icon={Inbox} title="Nothing assigned to you right now. Nice." text="New tickets will show up here as soon as they’re assigned." />
  ) : (
    <EmptyState icon={Inbox} title="No tickets yet" text="Tickets raised by employees will appear here." />
  );

  const title = user.role === 'EMPLOYEE' ? 'My tickets' : user.role === 'AGENT' ? 'My queue' : 'Tickets';

  return (
    <>
      <header className="page-head">
        <div>
          <h1>{title}</h1>
          <p className="muted">
            {user.role === 'EMPLOYEE' && 'Everything you have raised.'}
            {user.role === 'AGENT' && 'Tickets currently assigned to you.'}
            {isManager && 'Search, filter and open any ticket.'}
          </p>
        </div>
        {user.role !== 'AGENT' && (
          <Link to="/tickets/new" className="btn btn-primary">
            <Plus size={16} /> New ticket
          </Link>
        )}
      </header>

      <div className="toolbar">
        <div className="input-wrap search">
          <Search size={16} />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search title or description" aria-label="Search tickets" />
          {search && (
            <button className="icon-btn" onClick={() => setSearch('')} aria-label="Clear search">
              <X size={14} />
            </button>
          )}
        </div>

        <label className="select-wrap">
          <Filter size={14} />
          <select value={priority} onChange={(e) => update({ priority: e.target.value, page: 0 })} aria-label="Priority">
            <option value="">Priority: Any</option>
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {p.charAt(0) + p.slice(1).toLowerCase()}
              </option>
            ))}
          </select>
        </label>

        {isManager && (
          <label className="select-wrap">
            <Users size={14} />
            <select value={assignee} onChange={(e) => update({ assignee: e.target.value, page: 0 })} aria-label="Assignee">
              <option value="">Assignee: All</option>
              {(agents.data ?? []).map((a) => (
                <option key={a.agentId} value={a.agentId}>
                  {a.agentName}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      <div className="status-chips" role="group" aria-label="Filter by status">
        {['', ...STATUSES].map((s) => (
          <button key={s || 'all'} className={`schip ${status === s ? 'on' : ''}`} onClick={() => update({ status: s, page: 0 })}>
            {s ? statusLabel(s).charAt(0) + statusLabel(s).slice(1).toLowerCase() : 'All'}
          </button>
        ))}
      </div>

      <div className="card table-card">
        <div className="thead">
          <span>Ticket</span>
          <span>Title</span>
          <span>Priority</span>
          <span>Status</span>
          <span>Assignee</span>
          <span>SLA</span>
        </div>
        <DataBoundary
          loading={loading}
          error={error}
          onRetry={refetch}
          skeleton={<Skeleton rows={6} />}
          empty={rows.length === 0}
          emptyState={emptyState}
        >
          <div className="tbody" key={`${page}|${status}|${priority}|${assignee}|${q}`}>
            {rows.map((t, i) => (
              <TicketRow key={t.id} ticket={t} now={now} index={i} />
            ))}
          </div>
        </DataBoundary>
      </div>

      {!loading && !error && (
        <Pagination page={page} totalPages={totalPages} total={total} size={PAGE_SIZE} onChange={(p) => update({ page: p })} />
      )}
    </>
  );
}
