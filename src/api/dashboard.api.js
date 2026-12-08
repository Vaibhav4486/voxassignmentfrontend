import { http } from './http';

export const dashboardApi = {
  summary: () => http.get('/dashboard/summary').then((r) => r.data),
  agentWorkloads: () => http.get('/dashboard/agent-workloads').then((r) => r.data), // MANAGER only
};
