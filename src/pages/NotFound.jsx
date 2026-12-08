import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { EmptyState } from '../components/ui/States';

export default function NotFound() {
  return (
    <EmptyState
      icon={Compass}
      title="Page not found"
      text="That page doesn't exist or has moved."
      action={<Link to="/dashboard" className="btn btn-primary">Back to dashboard</Link>}
    />
  );
}
