# Viewers24 WhatsApp Evolution setup

The admin screen is available at `/admin/whatsapp`. Its API is protected by the existing admin JWT. Templates and campaigns are stored in the Viewers24 database, so local and live installations keep their own templates and campaign history.

Campaign audiences can be event-interest users or contacts imported from CSV. CSVs must include a phone/WhatsApp number column and a consent/opt-in column. Only rows with `yes`, `true`, `1`, `opted_in`, or `subscribed` are included; invalid numbers and duplicates are reported in the preview. The admin must also confirm opt-in before queueing a CSV campaign. PDF documents and WebP images can be attached to a campaign; CSV files are used only to import contacts.

Example CSV:

```csv
name,whatsapp_number,whatsapp_opt_in
Demo Contact,9876543210,yes
```

## Backend configuration

Set these variables in the backend process environment (never in the frontend):

```env
EVOLUTION_API_URL=http://127.0.0.1:8090
EVOLUTION_API_KEY=<the same key configured on Evolution API>
```

`EVOLUTION_API_URL` is the Evolution base URL reachable from the backend. On the Oracle VPS, use the local Docker-published URL when both services run on that VPS, or the Evolution service name when they share a Docker network. Do not expose the Evolution API key to the browser or commit it to source control.

Image uploads use the existing Cloudinary configuration and accept WebP files up to the backend's configured thumbnail size. PDF attachments are limited to 10 MB and stored in Cloudinary. CSV imports are limited to 2 MB and 5,000 opted-in contacts per campaign.

## Local verification

1. Run the frontend with `npm run dev`; its `/api` requests use the local Vite proxy to `http://localhost:5000`.
2. Start Evolution API and make sure its configured API key matches `EVOLUTION_API_KEY`.
3. Set `EVOLUTION_API_URL` and `EVOLUTION_API_KEY` in the local backend environment.
4. Start the Viewers24 backend; WhatsApp tables and the media-column migration are applied during startup.
5. Sign in to the admin panel, open **WhatsApp**, and create an instance.
6. Scan the QR code using WhatsApp → Linked Devices. Verify status is `open`.
7. Save or edit a template, then send a small test campaign to an event audience or a CSV containing test contacts that explicitly opted in. Verify the campaign report before using a larger audience.

Campaign messages support `{name}`, `{phone}`, and `{event}`. Evolution sends messages sequentially; delivery failures are retained in the campaign report and are not automatically retried.

## Oracle/live rollout

1. Back up the Viewers24 MySQL database.
2. Add `EVOLUTION_API_URL` and `EVOLUTION_API_KEY` to the backend service environment, using the existing Evolution server's URL and key.
3. Deploy/restart the Viewers24 backend. Startup creates the campaign tables.
4. Deploy the frontend build containing the WhatsApp admin route.
5. Log in to the live admin panel, create/reuse an Evolution instance, scan its QR on the linked phone, then send a test campaign to a small event audience.

Do not run a large campaign until the test QR, image upload, delivery status, and failed-recipient report have been confirmed on the live server.

## cPanel deployment notes

The frontend is a static Vite build and can be uploaded to a cPanel document root. Build it with the production API URL, for example:

```powershell
$env:VITE_API_BASE_URL = "https://your-api-domain.example"
npm run build
```

Upload the contents of `frontend/dist` to the frontend domain's document root. The backend is a Node.js/Express app and requires a cPanel **Setup Node.js App** feature (or a separate Node-capable host); ordinary PHP-only shared hosting cannot run it. Deploy the backend source with its `package.json` and `package-lock.json`, install production dependencies on the host, configure the backend environment variables there, and use the cPanel application startup/restart controls. Never include `.env`, API keys, database passwords, or `node_modules` in a release archive.

The live app must reach both its MySQL database and the Evolution API over the network. The Evolution service must remain reachable from the backend, and Cloudinary credentials must be configured for image/PDF uploads. Frontend and backend builds can be deployed separately; changing the code does not copy local templates, connected WhatsApp sessions, or campaign history into the live database.
