import { Link } from 'react-router-dom';
import { SlaPill } from '../ui/Badges';

export default function AttentionList({ tickets, now }) {
  return (
    <ul className="attention">
      {tickets.map((t) => (
        <li key={t.id}>
          <Link to={`/tickets/${t.id}`}>
            <div>
              <span className="mono ticket-no">{t.ticketNumber}</span>
              <div className="attention-title">{t.title}</div>
            </div>
            <SlaPill ticket={t} now={now} />
          </Link>
        </li>
      ))}
    </ul>
  );
}
