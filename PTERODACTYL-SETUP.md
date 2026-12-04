# AYANSHMC — Pterodactyl Setup

## Important
This repository is the web control panel only. GitHub Pages cannot run Pterodactyl Panel, Wings, Docker, or persistent Minecraft server processes.

Pterodactyl requires a separate Linux host with root access. Wings must run on a Linux machine with Docker. Do not mark a Minecraft server as online until the host confirms it is running.

## Target architecture
- Website: GitHub Pages (this repository)
- User accounts and points ledger: Supabase
- Game management: Pterodactyl Panel
- Game node agent: Pterodactyl Wings
- Bridge: a private HTTPS backend between this website and the Pterodactyl Application API

## Deployment prerequisites
1. A Linux VPS or dedicated machine (Ubuntu 24.04 LTS is a suitable target).
2. Root/sudo access and a public IP address.
3. A domain or subdomain with DNS access and HTTPS.
4. Docker installed on the node.
5. Pterodactyl Panel and Wings installed using the official documentation.
6. A private backend service to authenticate users and call the Pterodactyl API.

## Security rules
- Never put a Pterodactyl Application API key, client API key, Wings token, Supabase service-role key, or backend secret in app.js, HTML, CSS, GitHub Pages, or any public repository file.
- Store secrets only in the private backend's environment variables.
- Browser requests must go to the private backend, never directly to the Pterodactyl Application API.
- Verify ownership and permissions on the backend for every server action.
- Award points only from trusted, server-side verified playtime events. Never trust browser timers or client-submitted playtime.
- RAM upgrades must be checked against actual node capacity and applied through the trusted backend.
- Keep new server requests in pending until provisioning succeeds and Pterodactyl confirms the server exists.
- Do not expose console output or server files to users who do not own that server.

## Planned integration endpoints
The private backend may provide:
- POST /api/hosting/servers — validate and create a provisioning request.
- GET /api/hosting/servers — list only the signed-in user's servers.
- POST /api/hosting/servers/:id/power — authorized start/stop/restart.
- GET /api/hosting/servers/:id/console — authorized console access through a protected WebSocket proxy.
- POST /api/hosting/playtime-events — accept signed events from a trusted Minecraft-side integration only.
- POST /api/hosting/servers/:id/upgrade — validate points and capacity, then request a real resource upgrade.

These are design targets, not deployed endpoints.

## Official documentation
- Pterodactyl installation: https://pterodactyl.io/panel/1.0/getting_started.html
- Wings installation: https://pterodactyl.io/wings/1.0/installing.html
- Pterodactyl API: https://pterodactyl.io/api/

## Current status
- Documentation committed to the AYANSHMC GitHub repository.
- No Linux host is connected yet.
- No Pterodactyl Panel or Wings instance is installed yet.
- No Minecraft server is provisioned or online through this repository.