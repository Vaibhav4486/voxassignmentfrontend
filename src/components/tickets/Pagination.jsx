import { ChevronLeft, ChevronRight } from 'lucide-react';

// page is 0-based (Spring), the UI shows 1-based numbers
function pagesToShow(page, total) {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i);
  const set = new Set([0, total - 1, page - 1, page, page + 1]);
  const list = [...set].filter((p) => p >= 0 && p < total).sort((a, b) => a - b);
  const out = [];
  list.forEach((p, i) => {
    if (i > 0 && p - list[i - 1] > 1) out.push('gap-' + p);
    out.push(p);
  });
  return out;
}

export default function Pagination({ page, totalPages, total, size, onChange }) {
  if (!total) return null;
  const from = page * size + 1;
  const to = Math.min(total, (page + 1) * size);
  return (
    <div className="pager">
      <span className="muted small">
        Showing {from}–{to} of {total}
      </span>
      {totalPages > 1 && (
        <div className="pager-btns">
          <button className="pg" disabled={page === 0} onClick={() => onChange(page - 1)} aria-label="Previous page">
            <ChevronLeft size={14} />
          </button>
          {pagesToShow(page, totalPages).map((p) =>
            typeof p === 'string' ? (
              <span key={p} className="pg-gap">
                …
              </span>
            ) : (
              <button key={p} className={`pg ${p === page ? 'on' : ''}`} onClick={() => onChange(p)} aria-current={p === page ? 'page' : undefined}>
                {p + 1}
              </button>
            )
          )}
          <button className="pg" disabled={page >= totalPages - 1} onClick={() => onChange(page + 1)} aria-label="Next page">
            <ChevronRight size={14} />
          </button>
        </div>
      )}
    </div>
  );
}
