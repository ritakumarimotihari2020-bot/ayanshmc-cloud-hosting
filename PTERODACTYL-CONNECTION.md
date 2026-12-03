# AYANSHMC + Pterodactyl connection

## Decision
Use Pterodactyl as the Minecraft server control plane and keep the AYANSHMC website as the branded customer dashboard.

## Current state
The website and Supabase database can save server requests. No Minecraft server is provisioned yet. A request marked PENDING is only a database record.

## Required infrastructure
Before any request can become ONLINE, the project needs:
1. A Linux machine with enough available CPU, RAM and disk to host Minecraft servers.
2. Pterodactyl Panel and Wings installed and secured on that machine (or a separately managed panel and node).
3. A domain with HTTPS for the panel and API.
4. A small trusted backend service that talks to the Pterodactyl Application API.
5. A Paper/Purpur server egg and a supported Java runtime. Bedrock cross-play requires Geyser and Floodgate on compatible Java servers.

## Security rules
- Never put a Pterodactyl Application API key, Supabase service-role key, or node credentials in index.html or app.js.
- Keep all privileged keys in backend environment variables only.
- The browser may create a server request; only the trusted backend may create, start, stop, delete, or resize a Pterodactyl server.
- Verify player time from a server-side Minecraft plugin/agent. Never award points based on a browser timer or user-submitted value.
- Keep server IDs, resource limits, and ownership checks on the backend.

## Planned request flow
1. User signs in and submits a server request on AYANSHMC.
2. Supabase stores it as PENDING.
3. Backend validates the account, plan and available node capacity.
4. Backend creates the server through the Pterodactyl API and stores the returned server identifier.
5. Backend updates the request status. Only then can the dashboard show the real server status and controls.
6. A trusted Minecraft plugin reports authenticated play sessions to the backend. The backend awards one point per verified active hour, subject to anti-abuse checks.
7. A RAM upgrade request is accepted only when the wallet balance and actual node capacity allow it.

## What is not connected yet
- Pterodactyl Panel/Wings
- Hosting node / compute machine
- Trusted provisioning backend
- Minecraft playtime agent/plugin
- Real-time console and file manager proxy

## Next required decision
Choose the actual Linux hosting machine/provider. Pterodactyl is software, not free compute; the panel cannot run Minecraft servers by itself. Do not enter payment details or purchase a VPS without a parent/guardian reviewing the provider and cost.
