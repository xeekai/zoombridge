
import React, { useState, useEffect, useCallback } from 'react';
import { api } from './api';
import * as T from './types';
import './styles.css';

// --- Sub-components (defined outside to avoid re-renders) ---

const StatusPill: React.FC<{ status: T.WorkItemStatus | T.ConnectionStatus }> = ({ status }) => {
  const className = `pill pill-${status}`;
  return <span className={className}>{status}</span>;
};

const Skeleton: React.FC<{ height?: string; width?: string }> = ({ height = '1rem', width = '100%' }) => (
  <div className="skeleton" style={{ height, width, marginBottom: '0.5rem' }} />
);

const Toast: React.FC<{ message: string; onRemove: () => void }> = ({ message, onRemove }) => {
  useEffect(() => {
    const timer = setTimeout(onRemove, 3000);
    return () => clearTimeout(timer);
  }, [onRemove]);
  return <div className="toast animate-fade">{message}</div>;
};

// --- Main Views ---

const OverviewTab: React.FC<{ status: T.SystemStatus | null; loading: boolean }> = ({ status, loading }) => {
  if (loading) {
    return (
      <div className="grid grid-cols-4 animate-fade">
        {[1, 2, 3, 4].map(i => <div key={i} className="card"><Skeleton height="3rem" /><Skeleton width="60%" /></div>)}
      </div>
    );
  }

  if (!status) return <div>Failed to load system status.</div>;

  return (
    <div className="animate-fade">
      <div className="grid grid-cols-4" style={{ marginBottom: '2.5rem' }}>
        <div className="card">
          <div className="text-muted" style={{ marginBottom: '0.5rem' }}>Queue Depth</div>
          <div className="title-large" style={{ margin: 0 }}>{status.queueDepth}</div>
        </div>
        <div className="card">
          <div className="text-muted" style={{ marginBottom: '0.5rem' }}>Failed (24h)</div>
          <div className="title-large" style={{ margin: 0, color: status.failedCount24h > 0 ? 'var(--danger)' : 'inherit' }}>
            {status.failedCount24h}
          </div>
        </div>
        <div className="card">
          <div className="text-muted" style={{ marginBottom: '0.5rem' }}>Last Meeting Sync</div>
          <div className="text-body" style={{ fontWeight: 600 }}>{status.lastMeetingSyncAt ? new Date(status.lastMeetingSyncAt).toLocaleTimeString() : 'Never'}</div>
        </div>
        <div className="card">
          <div className="text-muted" style={{ marginBottom: '0.5rem' }}>Last Webhook</div>
          <div className="text-body" style={{ fontWeight: 600 }}>{status.lastWebhookAt ? new Date(status.lastWebhookAt).toLocaleTimeString() : 'None'}</div>
        </div>
      </div>

      <div className="grid grid-cols-2">
        <div className="card">
          <h3 className="title-medium">Recent Activity Sparkline</h3>
          <p className="text-muted">Relative processing volume over last 24h</p>
          <div className="sparkline" style={{ marginTop: '1.5rem' }}>
            {Array.from({ length: 24 }).map((_, i) => <div key={i} className="bar" />)}
          </div>
        </div>
        <div className="card">
          <h3 className="title-medium">System Health</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Version</span>
              <span className="text-muted">{status.version}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Batch Processor</span>
              <StatusPill status="success" />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Queue Status</span>
              <span className="text-muted">Optimal</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const ConnectionsTab: React.FC<{ 
  connections: T.ConnectionsResponse | null; 
  loading: boolean;
  onRefresh: () => void;
  onToast: (msg: string) => void;
}> = ({ connections, loading, onRefresh, onToast }) => {
  if (loading) return <div className="grid grid-cols-2"><Skeleton height="200px" /><Skeleton height="200px" /></div>;
  if (!connections) return <div>Connection data unavailable.</div>;

  const handleConnect = (type: 'zoom' | 'zoho') => {
    onToast(`Initiating ${type} authorization...`);
    const action = type === 'zoom' ? api.startZoomAuth : api.startZohoAuth;
    action(window.location.origin).then(res => {
      window.open(res.authUrl, '_blank');
    }).catch(err => onToast(`Error: ${err.message}`));
  };

  const handleDisconnect = (type: 'zoom' | 'zoho') => {
    if (!confirm(`Are you sure you want to disconnect ${type}?`)) return;
    const action = type === 'zoom' ? api.disconnectZoom : api.disconnectZoho;
    action().then(() => {
      onToast(`${type} disconnected.`);
      onRefresh();
    }).catch(err => onToast(`Error: ${err.message}`));
  };

  const ConnectionCard = ({ type, data }: { type: 'Zoom' | 'Zoho', data: T.ConnectionDetail }) => (
    <div className="card animate-fade">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '1.5rem' }}>
        <div>
          <h3 className="title-medium" style={{ marginBottom: '0.25rem' }}>{type}</h3>
          <p className="text-muted">{data.accountName || data.orgName || 'Not Connected'}</p>
        </div>
        <StatusPill status={data.status} />
      </div>
      <div style={{ marginBottom: '1.5rem' }}>
        <p className="text-muted" style={{ fontSize: '0.85rem', marginBottom: '0.5rem' }}>SCOPES</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
          {data.scopes.length > 0 ? data.scopes.map(s => (
            <span key={s} style={{ background: '#f0f0f0', padding: '2px 8px', borderRadius: '4px', fontSize: '0.75rem' }}>{s}</span>
          )) : <span className="text-muted">No permissions granted.</span>}
        </div>
      </div>
      <div style={{ display: 'flex', gap: '1rem' }}>
        {data.connected ? (
          <button className="btn btn-secondary" onClick={() => handleDisconnect(type.toLowerCase() as any)}>Disconnect</button>
        ) : (
          <button className="btn btn-primary" onClick={() => handleConnect(type.toLowerCase() as any)}>Connect {type}</button>
        )}
      </div>
      {data.lastError && (
        <div style={{ marginTop: '1rem', padding: '0.5rem', background: '#fff1f2', borderRadius: '4px', color: 'var(--danger)', fontSize: '0.85rem' }}>
          Error: {data.lastError}
        </div>
      )}
    </div>
  );

  return (
    <div className="grid grid-cols-2">
      <ConnectionCard type="Zoom" data={connections.zoom} />
      <ConnectionCard type="Zoho" data={connections.zoho} />
    </div>
  );
};

const SettingsSyncTab: React.FC<{ 
  settings: T.Settings | null;
  webhooks: T.WebhookInfo | null;
  loading: boolean;
  onToast: (msg: string) => void;
}> = ({ settings, webhooks, loading, onToast }) => {
  if (loading) return <div className="grid grid-cols-2"><Skeleton height="300px" /><Skeleton height="300px" /></div>;

  const handleSync = async (type: 'meetings' | 'phone') => {
    onToast(`Enqueuing ${type} sync...`);
    try {
      const res = await (type === 'meetings' ? api.syncMeetings() : api.syncPhone());
      onToast(`Successfully enqueued ${res.enqueuedCount} work items.`);
    } catch (e) {
      onToast('Sync initiation failed.');
    }
  };

  const copyWebhook = () => {
    if (webhooks?.webhookUrl) {
      navigator.clipboard.writeText(webhooks.webhookUrl);
      onToast('Webhook URL copied!');
    }
  };

  return (
    <div className="grid grid-cols-2 animate-fade">
      <div className="card">
        <h3 className="title-medium">Sync Controls</h3>
        <p className="text-muted" style={{ marginBottom: '1.5rem' }}>Configure lookup window and schedule.</p>
        
        <div className="form-group">
          <label>Lookback Window (Hours)</label>
          <input type="number" className="form-control" defaultValue={settings?.lookbackHours} />
        </div>
        
        <div className="form-group">
          <label>Nightly Sync Time</label>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <input type="time" className="form-control" defaultValue={settings?.schedule.timeHHMM} />
            <select className="form-control">
              <option>{settings?.schedule.timezone || 'UTC'}</option>
              <option>America/New_York</option>
              <option>Europe/London</option>
            </select>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
          <button className="btn btn-primary" onClick={() => handleSync('meetings')}>Run Meeting Sync</button>
          <button className="btn btn-secondary" onClick={() => handleSync('phone')}>Run Phone Sync</button>
        </div>
      </div>

      <div className="card">
        <h3 className="title-medium">Webhook Configuration</h3>
        <p className="text-muted" style={{ marginBottom: '1.5rem' }}>Incoming events from Zoom are handled here.</p>
        
        <div className="form-group">
          <label>Endpoint URL</label>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <input readOnly value={webhooks?.webhookUrl || ''} className="form-control" style={{ background: '#f5f5f5' }} />
            <button className="btn btn-secondary" onClick={copyWebhook}>Copy</button>
          </div>
        </div>

        <div style={{ marginTop: '1.5rem', padding: '1rem', background: '#f8f7f4', borderRadius: '8px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <span>Verification Status</span>
            <span style={{ color: webhooks?.verification.enabled ? 'var(--accent)' : 'var(--danger)', fontWeight: 700 }}>
              {webhooks?.verification.enabled ? 'ACTIVE' : 'INACTIVE'}
            </span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Last Event Seen</span>
            <span className="text-muted">{webhooks?.lastWebhookAt ? new Date(webhooks.lastWebhookAt).toLocaleTimeString() : 'Never'}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

const ActivityLogsTab: React.FC = () => {
  const [items, setItems] = useState<T.WorkItem[]>([]);
  const [logs, setLogs] = useState<T.LogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedItem, setSelectedItem] = useState<T.WorkItemDetail | null>(null);

  useEffect(() => {
    Promise.all([api.getWorkItems(''), api.getLogs('')]).then(([wRes, lRes]) => {
      setItems(wRes.items);
      setLogs(lRes.items);
      setLoading(false);
    });
  }, []);

  const openDrawer = async (id: string) => {
    const detail = await api.getWorkItem(id);
    setSelectedItem(detail);
  };

  if (loading) return <Skeleton height="400px" />;

  return (
    <div className="animate-fade">
      <div className="table-container" style={{ marginBottom: '2.5rem' }}>
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Type</th>
              <th>Subject</th>
              <th>Status</th>
              <th>Updated</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map(item => (
              <tr key={item.id}>
                <td className="text-muted">{item.id}</td>
                <td style={{ textTransform: 'capitalize' }}>{item.type}</td>
                <td style={{ fontWeight: 600 }}>{item.subject || 'Untitled'}</td>
                <td><StatusPill status={item.status} /></td>
                <td className="text-muted">{new Date(item.updatedAt).toLocaleTimeString()}</td>
                <td>
                  <button className="btn btn-secondary" style={{ padding: '0.25rem 0.75rem', fontSize: '0.75rem' }} onClick={() => openDrawer(item.id)}>View</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card" style={{ background: '#1a1a1a', color: '#a3a3a3', fontFamily: 'monospace', fontSize: '0.85rem' }}>
        <h4 style={{ color: 'white', marginBottom: '1rem' }}>System Logs</h4>
        {logs.map((log, i) => (
          <div key={i} style={{ marginBottom: '0.25rem' }}>
            <span style={{ color: '#525252' }}>[{new Date(log.ts).toLocaleTimeString()}]</span>{' '}
            <span style={{ color: log.level === 'error' ? 'var(--danger)' : log.level === 'warn' ? 'var(--accent-2)' : '#0d9488' }}>{log.level.toUpperCase()}</span>:{' '}
            <span>{log.message}</span>
          </div>
        ))}
      </div>

      {selectedItem && (
        <>
          <div className="drawer-overlay" onClick={() => setSelectedItem(null)} />
          <div className="drawer animate-fade">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '2rem' }}>
              <h2 className="title-large">Work Item Detail</h2>
              <button className="btn btn-secondary" onClick={() => setSelectedItem(null)}>Close</button>
            </div>
            
            <div className="form-group">
              <label>Status</label>
              <StatusPill status={selectedItem.status} />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '2rem' }}>
              <div>
                <label className="text-muted" style={{ fontSize: '0.75rem', display: 'block' }}>TYPE</label>
                <div style={{ fontWeight: 600 }}>{selectedItem.type.toUpperCase()}</div>
              </div>
              <div>
                <label className="text-muted" style={{ fontSize: '0.75rem', display: 'block' }}>RETRIES</label>
                <div style={{ fontWeight: 600 }}>{selectedItem.retries} / 5</div>
              </div>
            </div>

            {selectedItem.lastError && (
              <div className="card btn-danger" style={{ marginBottom: '1.5rem' }}>
                <label style={{ fontWeight: 700 }}>LAST ERROR</label>
                <p style={{ margin: '0.5rem 0 0' }}>{selectedItem.lastError}</p>
              </div>
            )}

            <div className="card" style={{ marginBottom: '1.5rem' }}>
              <h4 className="title-medium" style={{ fontSize: '1rem' }}>Zoho Writeback</h4>
              {selectedItem.zoho.targetId ? (
                <div style={{ fontSize: '0.9rem' }}>
                  Linked to {selectedItem.zoho.targetModule}: <span style={{ fontFamily: 'monospace' }}>{selectedItem.zoho.targetId}</span>
                </div>
              ) : (
                <p className="text-muted">Not yet synchronized to Zoho.</p>
              )}
            </div>

            <div className="card">
              <h4 className="title-medium" style={{ fontSize: '1rem' }}>Artifacts</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>AI Summary</span>
                  <span>{selectedItem.artifacts.summary.status.toUpperCase()}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Transcript</span>
                  <span>{selectedItem.artifacts.transcript.status.toUpperCase()}</span>
                </div>
              </div>
            </div>

            {(selectedItem.status === 'failed' || selectedItem.status === 'dead') && (
              <button className="btn btn-primary" style={{ width: '100%', marginTop: '2rem' }}>Retry Processing</button>
            )}
          </div>
        </>
      )}
    </div>
  );
};

// --- Export Wizard ---

const ExportWizard: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [step, setStep] = useState(1);
  const setupCommands = `npm install\nnpm run dev`;

  const copyCommands = () => {
    navigator.clipboard.writeText(setupCommands);
    alert('Commands copied!');
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal animate-fade" onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h2 className="title-large" style={{ margin: 0 }}>Export to Anti-Gravity</h2>
          <button className="btn btn-secondary" onClick={onClose}>&times;</button>
        </div>

        {step === 1 ? (
          <>
            <p className="text-muted">You are about to export this frontend to a local development environment. Please choose your method below.</p>
            <div className="grid grid-cols-2" style={{ marginTop: '2rem' }}>
              <div className="card" style={{ cursor: 'pointer', borderColor: 'var(--accent)' }} onClick={() => setStep(2)}>
                <h3 className="title-medium">Download ZIP</h3>
                <p className="text-muted">Recommended for fast local testing. Exports everything as a flat archive.</p>
              </div>
              <div className="card" style={{ cursor: 'pointer' }} onClick={() => setStep(2)}>
                <h3 className="title-medium">Push to GitHub</h3>
                <p className="text-muted">Best for team collaboration. Requires a linked GitHub account.</p>
              </div>
            </div>
            <div style={{ marginTop: '2rem', padding: '1rem', background: '#f8f7f4', borderRadius: '8px', fontSize: '0.9rem' }}>
              <strong>Note:</strong> Actual file export is handled by the AI Studio platform controls in the top bar. This wizard prepares your environment for what comes next.
            </div>
          </>
        ) : (
          <>
            <h3 className="title-medium">Setup Checklist</h3>
            <ul style={{ paddingLeft: '1.25rem', lineHeight: '1.8' }}>
              <li>Use the AI Studio <strong>Export</strong> button in the top menu.</li>
              <li>Extract the ZIP (or clone the repo) into your local workspace.</li>
              <li>Ensure Node.js 18+ is installed.</li>
              <li>Implement the Backend API routes matching the contract.</li>
            </ul>
            
            <div className="card" style={{ background: '#f5f5f5', border: '1px dashed var(--border)', marginTop: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <span style={{ fontWeight: 600, fontSize: '0.8rem' }}>SETUP COMMANDS</span>
                <button className="btn" style={{ padding: '2px 8px', fontSize: '0.7rem' }} onClick={copyCommands}>Copy</button>
              </div>
              <pre style={{ margin: 0, fontSize: '0.85rem' }}>{setupCommands}</pre>
            </div>

            <div style={{ marginTop: '2rem', textAlign: 'right' }}>
              <button className="btn btn-primary" onClick={onClose}>Got it, ready to build</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [activeTab, setActiveTab] = useState<'overview' | 'connections' | 'settings' | 'activity'>('overview');
  const [status, setStatus] = useState<T.SystemStatus | null>(null);
  const [connections, setConnections] = useState<T.ConnectionsResponse | null>(null);
  const [settings, setSettings] = useState<T.Settings | null>(null);
  const [webhooks, setWebhooks] = useState<T.WebhookInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState<string[]>([]);
  const [showExport, setShowExport] = useState(false);

  const addToast = (msg: string) => setToasts(prev => [...prev, msg]);
  const removeToast = (idx: number) => setToasts(prev => prev.filter((_, i) => i !== idx));

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [s, c, sett, w] = await Promise.all([
        api.getStatus(),
        api.getConnections(),
        api.getSettings(),
        api.getWebhooks()
      ]);
      setStatus(s);
      setConnections(c);
      setSettings(sett);
      setWebhooks(w);
    } catch (e) {
      addToast("Failed to fetch dashboard data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return (
    <div className="app-container">
      <header>
        <div className="brand">
          <h1>ZOOM BRIDGE</h1>
          <span>CRM & VOIP INTEGRATION CONSOLE</span>
        </div>
        <div className="header-actions">
          <button className="btn btn-secondary" onClick={() => setShowExport(true)}>Export to Anti-Gravity</button>
          <button className="btn btn-primary" onClick={fetchData}>Refresh</button>
        </div>
      </header>

      <nav className="tabs-nav">
        <button className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`} onClick={() => setActiveTab('overview')}>Overview</button>
        <button className={`tab-btn ${activeTab === 'connections' ? 'active' : ''}`} onClick={() => setActiveTab('connections')}>Connections</button>
        <button className={`tab-btn ${activeTab === 'settings' ? 'active' : ''}`} onClick={() => setActiveTab('settings')}>Sync + Settings</button>
        <button className={`tab-btn ${activeTab === 'activity' ? 'active' : ''}`} onClick={() => setActiveTab('activity')}>Activity + Logs</button>
      </nav>

      <main>
        {activeTab === 'overview' && <OverviewTab status={status} loading={loading} />}
        {activeTab === 'connections' && <ConnectionsTab connections={connections} loading={loading} onRefresh={fetchData} onToast={addToast} />}
        {activeTab === 'settings' && <SettingsSyncTab settings={settings} webhooks={webhooks} loading={loading} onToast={addToast} />}
        {activeTab === 'activity' && <ActivityLogsTab />}
      </main>

      <div className="toasts-container">
        {toasts.map((t, i) => <Toast key={i} message={t} onRemove={() => removeToast(i)} />)}
      </div>

      {showExport && <ExportWizard onClose={() => setShowExport(false)} />}
    </div>
  );
}
