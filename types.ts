
export type ConnectionStatus = "disconnected" | "connected" | "error";
export type WorkItemType = "meeting" | "phone";
export type WorkItemStatus = "queued" | "processing" | "success" | "failed" | "dead";
export type LogLevel = "debug" | "info" | "warn" | "error";

export interface SystemStatus {
  requestId: string;
  queueDepth: number;
  failedCount24h: number;
  lastMeetingSyncAt: string | null;
  lastPhoneSyncAt: string | null;
  lastWebhookAt: string | null;
  lastBatchRunAt: string | null;
  version: string;
}

export interface WebhookInfo {
  requestId: string;
  webhookUrl: string;
  verification: {
    provider: string;
    enabled: boolean;
  };
  lastWebhookAt: string | null;
  staleAfterMinutes: number;
}

export interface ConnectionDetail {
  connected: boolean;
  status: ConnectionStatus;
  accountName?: string;
  orgName?: string;
  scopes: string[];
  lastRefreshAt?: string;
  expiresAt?: string;
  lastError?: string;
}

export interface ConnectionsResponse {
  requestId: string;
  zoom: ConnectionDetail;
  zoho: ConnectionDetail;
}

export interface Settings {
  requestId: string;
  lookbackHours: number;
  schedule: {
    timeHHMM: string;
    timezone: string;
  };
  fallbackAccountId?: string;
}

export interface WorkItem {
  id: string;
  type: WorkItemType;
  status: WorkItemStatus;
  subject?: string;
  createdAt: string;
  updatedAt: string;
  retries: number;
  nextRunAt?: string;
  correlationId?: string;
  lastError?: string;
}

export interface WorkItemDetail extends WorkItem {
  payload: any;
  artifacts: {
    summary: { status: "available" | "unavailable" | "pending" | "error"; updatedAt?: string; reason?: string };
    transcript: { status: "available" | "unavailable" | "pending" | "error"; fileName?: string; bytes?: number; updatedAt?: string; reason?: string };
  };
  zoho: {
    targetModule?: "Contacts" | "Leads" | "Accounts";
    targetId?: string;
    noteId?: string;
    attachmentId?: string;
  };
}

export interface LogEntry {
  ts: string;
  level: LogLevel;
  message: string;
  correlationId?: string;
  context?: any;
}

export interface PaginatedResponse<T> {
  requestId: string;
  items: T[];
  nextCursor?: string;
}
