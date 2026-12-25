# Social Store Bahrain MySQL mode

See MYSQL-BAHRAIN.md. The DB_ENGINE=mysql startup uses only MySQL. Never automatically seed or sync from snapshots. Use disposable test databases ending in _test. The storage instructions below apply to legacy mode.

# AGENTS.md

## Cursor Cloud specific instructions

This repository implements **Social Store** from `Tech. Document` as an npm workspace (`client` + `server`).

### Services

| Service | Dev command | URL |
|---------|-------------|-----|
| Vite frontend | `npm run dev` (workspace root) | http://localhost:5173 |
| Express API | started with `npm run dev` | http://localhost:3001 (`/api/*`) |

Vite proxies `/api` to port **3001** during development. For production-style serving, run `npm run build` then `npm start` (API serves `client/dist` on port 3001).

### Standard commands (root)

- **Install:** `npm install`
- **Dev:** `npm run dev`
- **Lint:** `npm run lint`
- **Test:** `npm run test` (server API tests only)
- **Build:** `npm run build`

### Dynamic database

Catalog, site settings (complaint email, WhatsApp numbers, About Us, social links), and complaints persist in **`~/social-store-bahrain-data/`** (override with `DATA_DIR` / `DATABASE_PATH`). Production **never** inserts `shared/defaultServices.js` unless `ALLOW_FACTORY_SEED=1` (dev only). Empty local disks stay empty until a replica or off-host backup hydrates. Admin edits persist to `admin-state.json` + `admin-state.backup.json` on `/local`, `/root`, and `$HOME`, and to GitHub (`catalog-backup/admin-state.json`) when a backup token is configured. Empty production disks restore from committed `catalog-backup/` and the default public raw GitHub URL without a token. Uploaded images live under that folder’s `uploads/services/` and are served from `/api/uploads/...`. Bundled service JPEGs live in `client/public/images/`. Public pages load live data via `GET /api/services` and `GET /api/settings`. If the API is down, the browser uses the last live catalog, then the hardcoded source list. Expired limited-time offers are omitted from the public catalog but remain visible in Admin.

### Complaint email

Local dev works without SMTP: submissions are stored in SQLite (and appended to `server/data/complaints.jsonl`) and screenshots land in `server/data/uploads/`. Set `SMTP_HOST`, `SMTP_USER`, `SMTP_PASS` (and optional `COMPLAINT_EMAIL`) for real delivery. The active inbox address is also editable in Admin → Edit Services → Complaint Email ID.

### Admin panel

Click the header Admin icon to open a **modal** (no separate `/admin` page). After login, the dashboard offers **Add Services**, **Edit Services** (Services, Complaint Email, Contact Details, About Us), and **Export / Import catalog backup**. Configure `ADMIN_USERNAME`, `ADMIN_PASSWORD`, and optionally `ADMIN_SESSION_SECRET`. Session token is stored in `localStorage` key `globalstores_admin_token`.

**GoDaddy:** Admin requires the Node process (`npm run build && npm start`). Empty disks restore from packaged `catalog-backup/` and the public raw URL `https://raw.githubusercontent.com/Yunusbashashaik/Social_Store-Bahrain/main/catalog-backup/admin-state.json` without a token. Optional: `CATALOG_BACKUP_TOKEN` + `CATALOG_BACKUP_REPO` to **push** admin edits. Never set `ALLOW_FACTORY_SEED` in production. Static FTP uploads cannot serve `/api/admin/login` and will show “Load failed”. Verify `GET /api/health` on the live domain. If the API is on another host, set `apiUrl` in `client/public/runtime-config.js`.

### E2E notes

- WhatsApp buttons open `wa.me` in a new tab (external; no local WhatsApp service). Numbers come from the database settings.
- Arabic mode toggles `body.rtl` and persists language in `localStorage` key `globalstores_lang`.
- Services with price `0` / `outOfStock` show an Out of Stock badge and disable Add to Cart.
- Optional Eid/Special offers show a countdown badge in place of Out of Stock while active and disappear from the store when they expire.
