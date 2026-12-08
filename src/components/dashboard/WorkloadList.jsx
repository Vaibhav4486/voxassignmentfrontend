import { useEffect, useState } from 'react';
import Avatar from '../ui/Avatar';

export const loadTone = (n) => (n <= 2 ? 'ok' : n <= 5 ? 'mid' : 'high');

// Agents with the fewest active tickets first. Bar colour: green -> amber -> red by load.
export default function WorkloadList({ agents = [] }) {
  const [drawn, setDrawn] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setDrawn(true), 40);
    return () => clearTimeout(t);
  }, []);
  const max = Math.max(1, ...agents.map((a) => a.activeTicketCount));

  if (!agents.length) return <p className="muted small">No agents yet. Register a user with the Agent role.</p>;

  return (
    <div className="bars">
      {agents.map((a, i) => (
        <div className="bar-row work-row" key={a.agentId}>
          <Avatar name={a.agentName} size={26} />
          <span className="bar-label">{a.agentName}</span>
          <div className="bar-track">
            <div
              className={`bar-fill load-${loadTone(a.activeTicketCount)}`}
              style={{ width: drawn ? `${(a.activeTicketCount / max) * 100}%` : '0%', transitionDelay: `${i * 60}ms` }}
            />
          </div>
          <strong className="tabular">{a.activeTicketCount}</strong>
        </div>
      ))}
    </div>
  );
}
