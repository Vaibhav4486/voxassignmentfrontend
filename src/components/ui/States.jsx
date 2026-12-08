import { AlertTriangle, Inbox, Loader2, RefreshCw } from 'lucide-react';

export function Spinner({ size = 16 }) {
  return <Loader2 size={size} className="spin" />;
}

export function Skeleton({ rows = 5, height = 52 }) {
  return (
    <div className="skeleton-list" aria-busy="true" aria-label="Loading">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="skeleton" style={{ height, animationDelay: `${i * 80}ms` }} />
      ))}
    </div>
  );
}

export function EmptyState({ icon: Icon = Inbox, title, text, action }) {
  return (
    <div className="state-box">
      <div className="state-icon">
        <Icon size={22} />
      </div>
      <h3>{title}</h3>
      {text && <p>{text}</p>}
      {action}
    </div>
  );
}

export function ErrorState({ message, onRetry, compact }) {
  return (
    <div className={`error-state ${compact ? 'compact' : ''}`} role="alert">
      <AlertTriangle size={20} />
      <div className="grow">
        <strong>{message || 'Something went wrong'}</strong>
        <span>Check your connection and try again.</span>
      </div>
      {onRetry && (
        <button className="btn btn-ghost btn-sm" onClick={onRetry}>
          <RefreshCw size={14} /> Retry
        </button>
      )}
    </div>
  );
}

// Wraps every data view so loading / error / empty look the same everywhere.
export function DataBoundary({ loading, error, empty, onRetry, skeleton, emptyState, children }) {
  if (loading) return skeleton || <Skeleton />;
  if (error) return <ErrorState message={error.message} onRetry={onRetry} />;
  if (empty) return emptyState;
  return children;
}
