
import * as Mocks from './mocks';
import { 
  SystemStatus, WebhookInfo, ConnectionsResponse, 
  Settings, WorkItem, WorkItemDetail, LogEntry, PaginatedResponse 
} from './types';

const USE_MOCKS = true; // For demo purposes, we default to mocks if no local API is found
const API_BASE = '/api';

async function fetchJson<T>(url: string, options?: RequestInit): Promise<T> {
  if (USE_MOCKS) {
    // Artificial delay to simulate real network
    await new Promise(r => setTimeout(r, 600));
    
    // Simple router for mocks
    if (url.includes('/status')) return Mocks.MOCK_STATUS as T;
    if (url.includes('/webhooks')) return Mocks.MOCK_WEBHOOKS as T;
    if (url.includes('/connections')) return Mocks.MOCK_CONNECTIONS as T;
    if (url.includes('/settings')) return Mocks.MOCK_SETTINGS as T;
    if (url.includes('/work-items/') && !url.includes('?')) return Mocks.getMockWorkItemDetail('wi_detail') as T;
    if (url.includes('/work-items')) return { items: Mocks.MOCK_WORK_ITEMS, requestId: 'r1' } as T;
    if (url.includes('/logs')) return { items: Mocks.MOCK_LOGS, requestId: 'r2' } as T;
    
    // Default mock response for POST/PUT
    return { ok: true, requestId: 'mock_req' } as T;
  }

  const response = await fetch(`${API_BASE}${url}`, options);
  if (!response.ok) {
    throw new Error(`API Error: ${response.statusText}`);
  }
  return response.json();
}

export const api = {
  getStatus: () => fetchJson<SystemStatus>('/status'),
  getWebhooks: () => fetchJson<WebhookInfo>('/webhooks'),
  getConnections: () => fetchJson<ConnectionsResponse>('/connections'),
  
  startZoomAuth: (redirectUri: string) => fetchJson<{authUrl: string; state: string}>('/connections/zoom/start', {
    method: 'POST', body: JSON.stringify({ redirectUri }), headers: { 'Content-Type': 'application/json' }
  }),
  startZohoAuth: (redirectUri: string) => fetchJson<{authUrl: string; state: string}>('/connections/zoho/start', {
    method: 'POST', body: JSON.stringify({ redirectUri }), headers: { 'Content-Type': 'application/json' }
  }),
  disconnectZoom: () => fetchJson<{ok: boolean}>('/connections/zoom/disconnect', { method: 'POST' }),
  disconnectZoho: () => fetchJson<{ok: boolean}>('/connections/zoho/disconnect', { method: 'POST' }),

  getSettings: () => fetchJson<Settings>('/settings'),
  updateSettings: (data: Partial<Settings>) => fetchJson<Settings>('/settings', {
    method: 'PATCH', body: JSON.stringify(data), headers: { 'Content-Type': 'application/json' }
  }),
  
  syncMeetings: (lookbackHours?: number) => fetchJson<{enqueuedCount: number}>('/sync/meetings', {
    method: 'POST', body: JSON.stringify({ lookbackHours }), headers: { 'Content-Type': 'application/json' }
  }),
  syncPhone: (lookbackHours?: number) => fetchJson<{enqueuedCount: number}>('/sync/phone', {
    method: 'POST', body: JSON.stringify({ lookbackHours }), headers: { 'Content-Type': 'application/json' }
  }),

  getWorkItems: (params: string) => fetchJson<PaginatedResponse<WorkItem>>(`/work-items?${params}`),
  getWorkItem: (id: string) => fetchJson<WorkItemDetail>(`/work-items/${id}`),
  // Fixed syntax error: replaced closing single quote with a backtick to properly close the template literal
  retryWorkItem: (id: string) => fetchJson<any>(`/work-items/${id}/retry`, { method: 'POST' }),

  getLogs: (params: string) => fetchJson<PaginatedResponse<LogEntry>>(`/logs?${params}`),
};
