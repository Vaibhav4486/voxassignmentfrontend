// Mirrors the backend state machine (TicketService) so the UI only ever
// shows moves the server will accept.
export const NEXT = {
  OPEN: ['ASSIGNED'],
  ASSIGNED: ['IN_PROGRESS'],
  IN_PROGRESS: ['RESOLVED'],
  RESOLVED: ['CLOSED', 'IN_PROGRESS'], // IN_PROGRESS from RESOLVED = reopen
  CLOSED: [],
};

// Backend returns names (not ids) on the ticket, so ownership is checked by name.
export function allowedActions(ticket, user) {
  if (!ticket || !user) return [];
  const manager = user.role === 'MANAGER';
  const isAgent = ticket.assignedAgentName && ticket.assignedAgentName === user.name;
  const isCreator = ticket.createdByName === user.name;

  return (NEXT[ticket.status] || [])
    .filter((to) => {
      if (to === 'ASSIGNED') return false; // handled by the Assign control
      if (manager) return true;
      if (to === 'RESOLVED') return user.role === 'AGENT' && isAgent;
      if (to === 'CLOSED') return user.role === 'EMPLOYEE' && isCreator;
      if (ticket.status === 'RESOLVED') return user.role === 'EMPLOYEE' && isCreator; // reopen
      return user.role === 'AGENT' && isAgent; // start progress
    })
    .map((to) => {
      if (to === 'IN_PROGRESS' && ticket.status === 'RESOLVED') return { to, label: 'Reopen', kind: 'warn' };
      if (to === 'IN_PROGRESS') return { to, label: 'Start progress', kind: 'primary' };
      if (to === 'RESOLVED') return { to, label: 'Mark resolved', kind: 'success' };
      return { to, label: 'Close ticket', kind: 'ghost' };
    });
}

export const canAssign = (ticket, user) =>
  user?.role === 'MANAGER' && ['OPEN', 'ASSIGNED', 'IN_PROGRESS'].includes(ticket?.status);
