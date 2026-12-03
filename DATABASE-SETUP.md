# AYANSHMC Cloud Hosting — database setup

This repository currently contains a static website preview. The database schema below prepares secure account, server, playtime and points records; it does not yet provision Minecraft servers.

## 1. Create a Supabase project
1. Open https://supabase.com/ and create a project.
2. In the project, open **SQL Editor**.
3. Open `database/schema.sql` from this repository, copy its full contents, paste into SQL Editor, and run it.
4. In **Project Settings → API**, copy the Project URL and the **publishable/anon** key for later frontend setup.

## 2. Security rules
- Never put the `service_role` key in `index.html`, `app.js`, or any public GitHub file.
- Users can read their own profile, servers, playtime sessions and points history.
- The browser cannot award points or mark playtime as verified.
- A trusted backend/host agent must verify active Minecraft sessions and write point awards.
- RAM upgrades must only be applied by a trusted provisioning backend after checking the balance.

## 3. Proposed reward rule
One point per 60 verified minutes of active playtime. This is a proposed AYANSHMC rule, not an official ShulkerBoxes rate. Avoid awarding multiple points for the same session.

## 4. What is still not connected
- Signup/login UI
- Backend verification of Minecraft player sessions
- Point-award worker
- Real compute host and Minecraft server provisioning
- Console, file manager, backups and real RAM upgrades

GitHub Pages can host the website files, but it cannot run persistent Minecraft server processes.
