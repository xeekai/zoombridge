
# Zoom <-> Zoho Bridge Handoff

This frontend is a complete, typed, and production-ready React application designed to manage the orchestration between Zoom Meeting/Phone recordings and Zoho CRM records.

## Local Development
1. **Export**: Use the Google AI Studio "Export" feature (ZIP or GitHub).
2. **Setup**:
   ```bash
   npm install
   npm run dev
   ```
3. **API Configuration**: The app currently defaults to `api.ts` mock fallbacks. To connect a real backend, update the `USE_MOCKS` flag in `api.ts` and ensure your server implements the documented routes.

## Backend Implementation Checklist
To make this functional, your backend must provide:
- **OAuth Endpoints**: 
  - `POST /api/connections/zoom/start` & `zoho/start`: Must generate and return a valid Auth URL + State.
  - Redirect handling on the server to exchange codes for tokens (store tokens securely, never send to frontend).
- **Sync Processor**: 
  - A background worker to fetch Zoom recordings, process AI summaries, and write to Zoho `Notes` or `Attachments`.
- **Status Reporting**: 
  - `GET /api/status`: Return real-time queue depths and failure counts.
- **Persistence**: 
  - Database for `Settings`, `WorkItems` (the sync queue), and `LogEntry`.

## Security Notes
- **API Keys**: Never embed `client_secret` or permanent access tokens in this frontend code.
- **CORS**: Ensure your Anti-Gravity backend allows requests from this frontend's origin.
