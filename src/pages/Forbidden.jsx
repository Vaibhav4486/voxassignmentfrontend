import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { EmptyState } from '../components/ui/States';

export default function Forbidden() {
  return (
    <EmptyState
      icon={ShieldAlert}
      title="You don't have access to this page"
      text="Your role doesn't include this area."
      action={<Link to="/dashboard" className="btn btn-primary">Back to dashboard</Link>}
    />
  );
}
