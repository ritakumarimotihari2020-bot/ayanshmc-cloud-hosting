# AYANSHMC — Pterodactyl Setup

## What GitHub can and cannot do
- GitHub Pages hosts the AYANSHMC website only.
- GitHub Actions can securely connect to a Linux VPS and run deployment checks or automation.
- Pterodactyl Panel, Wings, Docker and Minecraft servers must run on a separate Linux machine. They cannot run on GitHub Pages.

## Current state
- Website integration placeholder: added to the dashboard.
- GitHub Actions workflow: manual VPS preflight check added.
- VPS: not connected.
- Panel/Wings: not installed.
- Minecraft servers: none provisioned.

## Before running the workflow
A trusted adult / VPS administrator must provide a Linux VPS with SSH access and configure these GitHub repository Actions secrets:
- `PTERO_VPS_HOST`: VPS IP or hostname
- `PTERO_VPS_USER`: SSH username
- `PTERO_VPS_SSH_KEY`: private SSH key for that account

Never commit SSH keys, Pterodactyl tokens, Wings tokens, Supabase service-role keys, or passwords to the repository. Do not paste secrets into chat.

## Run the preflight
Open GitHub → repository → Actions → **Pterodactyl host preflight** → Run workflow.
It checks the remote operating system, architecture, memory, disk, and Docker availability. It does NOT install Pterodactyl. This check cannot succeed until a VPS and the three secrets exist.

## Installation target
Use the official Pterodactyl documentation for the actual Panel and Wings installation:
- Panel: https://pterodactyl.io/panel/1.0/getting_started.html
- Wings: https://pterodactyl.io/wings/1.0/installing.html
- API: https://pterodactyl.io/api/

## Security and provisioning
Keep the Pterodactyl Application API key and Wings credentials only in a private backend's environment variables. The browser must call that backend, not the Pterodactyl API directly. Verify server ownership for every action and award playtime points only from trusted server-side events. Keep requests pending until the host confirms provisioning.
