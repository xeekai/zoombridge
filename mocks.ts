
import { 
  SystemStatus, WebhookInfo, ConnectionsResponse, 
  Settings, WorkItem, WorkItemDetail, LogEntry, PaginatedResponse 
} from './types';

const now = new Date().toISOString();
const hourAgo = new Date(Date.now() - 3600000).toISOString();

export const MOCK_STATUS: SystemStatus = {
  requestId: "req_123",
  queueDepth: 42,
  failedCount24h: 3,
  lastMeetingSyncAt: hourAgo,
  lastPhoneSyncAt: hourAgo,
  lastWebhookAt: now,
  lastBatchRunAt: now,
  version: "1.2.4-stable"
};

export const MOCK_WEBHOOKS: WebhookInfo = {
  requestId: "req_456",
  webhookUrl: "https://bridge.api.enterprise.com/webhooks/zoom/xyz",
  verification: { provider: "zoom", enabled: true },
  lastWebhookAt: hourAgo,
  staleAfterMinutes: 30
};

export const MOCK_CONNECTIONS: ConnectionsResponse = {
  requestId: "req_789",
  zoom: {
    connected: true,
    status: "connected",
    accountName: "Enterprise Admin",
    scopes: ["meeting:read", "recording:read", "user:read"],
    lastRefreshAt: hourAgo,
    expiresAt: new Date(Date.now() + 86400000).toISOString()
  },
  zoho: {
    connected: false,
    status: "disconnected",
    scopes: ["ZohoCRM.modules.ALL", "ZohoCRM.settings.ALL"],
  }
};

export const MOCK_SETTINGS: Settings = {
  requestId: "req_000",
  lookbackHours: 24,
  schedule: { timeHHMM: "03:00", timezone: "America/New_York" },
  fallbackAccountId: "admin_user_01"
};

export const MOCK_WORK_ITEMS: WorkItem[] = [
  { id: "wi_1", type: "meeting", status: "success", subject: "Product Sync Q3", createdAt: hourAgo, updatedAt: now, retries: 0 },
  { id: "wi_2", type: "phone", status: "failed", subject: "Call with +15551234", createdAt: hourAgo, updatedAt: now, retries: 2, lastError: "Zoho API Limit Exceeded" },
  { id: "wi_3", type: "meeting", status: "processing", subject: "Engineering All-Hands", createdAt: now, updatedAt: now, retries: 0 },
  { id: "wi_4", type: "meeting", status: "queued", subject: "Design Critique", createdAt: now, updatedAt: now, retries: 0 },
  { id: "wi_5", type: "phone", status: "dead", subject: "Call with Lead #99", createdAt: hourAgo, updatedAt: hourAgo, retries: 5, lastError: "Invalid Payload" }
];

export const getMockWorkItemDetail = (id: string): WorkItemDetail => ({
  ...MOCK_WORK_ITEMS[0],
  id,
  payload: { zoomMeetingId: "888222111", duration: 45 },
  artifacts: {
    summary: { status: "available", updatedAt: now },
    transcript: { status: "available", fileName: "transcript_888.vtt", bytes: 10240, updatedAt: now }
  },
  zoho: {
    targetModule: "Contacts",
    targetId: "zc_999222",
    noteId: "note_123"
  }
});

export const MOCK_LOGS: LogEntry[] = [
  { ts: now, level: "info", message: "Batch sync started", correlationId: "corr_1" },
  { ts: now, level: "error", message: "Failed to fetch recording for meeting 123", correlationId: "corr_2", context: { error: "404 Not Found" } },
  { ts: hourAgo, level: "warn", message: "Zoom webhook received for expired meeting", correlationId: "corr_3" },
  { ts: hourAgo, level: "debug", message: "Refreshing Zoho access token", correlationId: "corr_4" }
];
