import { useState } from 'react';
import { Lock, MessageSquare, Send } from 'lucide-react';
import { ticketsApi } from '../../api/tickets.api';
import { useToast } from '../../context/ToastContext';
import { fmtTime } from '../../lib/format';
import Avatar from '../ui/Avatar';
import { DataBoundary, EmptyState, Skeleton, Spinner } from '../ui/States';

export default function CommentSection({ ticketId, user, query }) {
  const toast = useToast();
  const [text, setText] = useState('');
  const [internal, setInternal] = useState(false);
  const [sending, setSending] = useState(false);
  const canInternal = user.role !== 'EMPLOYEE'; // employees never see or write internal notes
  const list = query.data ?? [];

  const send = async () => {
    const content = text.trim();
    if (!content || sending) return;
    setSending(true);
    try {
      const c = await ticketsApi.addComment(ticketId, content, canInternal && internal);
      query.setData((l) => [...(l ?? []), c]);
      setText('');
      setInternal(false);
      query.refresh();
    } catch (err) {
      toast.error(err.message); // draft is kept
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="card col-card">
      <h2 className="card-title">Comments · {list.length}</h2>

      <div className="scroll-area">
        <DataBoundary
          loading={query.loading}
          error={query.error}
          onRetry={query.refetch}
          skeleton={<Skeleton rows={3} />}
          empty={list.length === 0}
          emptyState={<EmptyState icon={MessageSquare} title="No comments yet" text="Start the conversation below." />}
        >
          <ul className="comments">
            {list.map((c) => (
              <li key={c.id ?? `${c.authorName}-${c.createdAt}`} className={`comment ${c.internal ? 'internal' : ''}`}>
                <div className="comment-head">
                  <Avatar name={c.authorName} size={22} />
                  <strong>{c.authorName}</strong>
                  {c.internal && (
                    <span className="internal-tag">
                      <Lock size={11} /> INTERNAL
                    </span>
                  )}
                  <span className="muted small push-right">{fmtTime(c.createdAt)}</span>
                </div>
                <p>{c.content}</p>
              </li>
            ))}
          </ul>
        </DataBoundary>
      </div>

      <div className="composer">
        <textarea
          className="plain-textarea"
          rows={2}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) send();
          }}
          placeholder={internal ? 'Write an internal note (hidden from employees)…' : 'Write a reply…'}
          aria-label="Write a comment"
        />
        <div className="composer-row">
          {canInternal ? (
            <label className="switch">
              <input type="checkbox" checked={internal} onChange={(e) => setInternal(e.target.checked)} />
              <span className="switch-ui" />
              <span className="small">Internal note</span>
            </label>
          ) : (
            <span />
          )}
          <button className="btn btn-primary btn-sm" onClick={send} disabled={!text.trim() || sending}>
            {sending ? <Spinner size={14} /> : <Send size={14} />} Send
          </button>
        </div>
      </div>
    </div>
  );
}
