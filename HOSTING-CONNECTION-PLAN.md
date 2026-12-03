# AYANSHMC Hosting connection — next integration

## Current state
The public site and Supabase request dashboard are online. Server requests are saved as `pending`. No Minecraft daemon or compute machine is connected, so no server can honestly be started yet.

## Recommended architecture
- **Panel:** Pterodactyl Panel (server lifecycle, console, files, backups)
- **Node:** Pterodactyl Wings on a Linux machine with available CPU/RAM/storage
- **Website:** GitHub Pages frontend (this repository)
- **Database/auth:** Supabase
- **Backend bridge:** a private HTTPS API between the website and Pterodactyl

## Required before live provisioning
1. A Linux host with enough available resources and a reachable network.
2. Pterodactyl Panel installed and connected to Wings.
3. A server-side API service. It must keep the Pterodactyl Application API key private.
4. A server-side worker that validates requests, checks available resources, creates servers, and updates Supabase status.
5. A Paper/Purpur egg for Java. For Java + Bedrock cross-play, install Geyser and Floodgate after the Java server is provisioned.
6. A trusted Minecraft plugin/agent that reports player sessions to the backend. The backend, not the browser, calculates verified playtime and awards points.

## Secret handling
Never put a Pterodactyl Application API key, Supabase service-role key, or backend secret in `app.js`, `index.html`, GitHub Pages, or any browser code. Store secrets only as server-side environment variables.

## API bridge contract (planned)
- `POST /api/server-requests`: validate logged-in user and create a pending request.
- `GET /api/servers`: return only the logged-in user's server status.
- `POST /api/servers/:id/power`: allow only start/stop/restart after ownership checks.
- `GET /api/servers/:id/console`: return authorized console output.
- `POST /api/agent/playtime`: accept signed host-agent events, reject duplicates, and award points only from verified active sessions.
- `POST /api/servers/:id/upgrade`: atomically debit points and change limits only when host capacity is available.

## Important
Do not mark a server `online` merely because a request was saved. Keep it `pending` until the backend confirms that Pterodactyl created it and the node reports it running.
