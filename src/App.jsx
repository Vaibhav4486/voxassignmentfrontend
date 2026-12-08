import { Navigate, Route, Routes } from 'react-router-dom';
import AppShell from './components/layout/AppShell';
import ProtectedRoute from './components/layout/ProtectedRoute';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import NewTicket from './pages/NewTicket';
import NotFound from './pages/NotFound';
import Team from './pages/Team';
import TicketDetail from './pages/TicketDetail';
import Tickets from './pages/Tickets';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppShell />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="tickets" element={<Tickets />} />
          <Route path="tickets/:id" element={<TicketDetail />} />
          <Route element={<ProtectedRoute roles={['EMPLOYEE', 'MANAGER']} />}>
            <Route path="tickets/new" element={<NewTicket />} />
          </Route>
          <Route element={<ProtectedRoute roles={['MANAGER']} />}>
            <Route path="team" element={<Team />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Route>
      </Route>
    </Routes>
  );
}
