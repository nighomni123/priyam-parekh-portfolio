# Priyam XP

Interactive 3D room & Windows-XP-style desktop portfolio for **Priyam Parekh** (`PPMacha`) — Creative Strategist at Schbang (Creative Direction, PR & Communications, Content & Social Media, Brand Storytelling).

- **3D Room:** https://priyam-parekh-portfolio.vercel.app/room
- **XP Desktop:** https://priyam-parekh-portfolio.vercel.app/
- **Admin Control Panel:** https://priyam-parekh-portfolio.vercel.app/admin

> Adapted from [`lefotugrapher/kayzee-xp`](https://github.com/lefotugrapher/kayzee-xp) (three.js + Blender Cycles pre-rendered room).

---

## Run Locally

```bash
cd site
node dev/server.mjs        # http://127.0.0.1:7500  (room at /room, admin at /admin)
```

No build or install step is required for the front end. Useful query flags:
- `/?desktop` — skip boot & login screens
- `/?open=resume` (or `projects`, `about`, `contact`, `music`, `games`) — open a window directly

---

## Layout

```
site/                  Deployed to Vercel (Vercel Root Directory = "site")
  index.html           XP desktop entry (boot, login, shell)
  shell.js, wm.js      Desktop shell, taskbar, Start menu, window manager
  world.js, sprites.js Three.js voxel hill & pixel/voxel icons
  apps/                Desktop windows: projects, media, resume, about, contact, music, games, guestbook
  data/                site.json, covers/, playlist-snapshot.json
  lib/                 resume-data.js, site.js, boot.js, sound.js, cursors.js
  room/                3D room page (room.js, room.glb, renders, push-in/out films, wall art)
  api/                 Vercel serverless functions (site, contact, guestbook, links, spotify, visits, admin)
  admin/               XP-style Control Panel (/admin)
  dev/server.mjs       Local dev server
room/                  Blender 5.x procedural scene scripts & textures (for re-rendering the 3D room)
docs/                  Original architecture & design notes
```

---

## Remaining Setup & Customization Checklist

### 1. Portfolio Content & Personalization (Code / Assets)
- [ ] **Projects & Covers (`site/data/site.json`, `site/data/covers/`):**
  - Add cover thumbnails for the 11 *Bunker Mumbai* Instagram items (so the 3D room's *"In a hurry? Top work"* cards and My Projects tiles show previews instead of generated placeholders).
  - Double-check `"year": "2026"` on *Bunker Mumbai* entries (update to `2025` if applicable).
  - Add any additional brands, campaigns, or films.
- [ ] **Full Résumé & Downloadable CV (`site/lib/resume-data.js`, `site/data/`):**
  - Fill in full work history (dates, prior roles), education, and tools in `site/lib/resume-data.js`.
  - Add a PDF CV (either upload and set `settings.resumePdfUrl` in `site/data/site.json` / `/admin`, or commit `site/data/Priyam_Parekh_CV.pdf`). Until set, the Download button falls back to Print / Save as PDF.
- [ ] **Spotify Playlist (`site/data/site.json`, `site/data/playlist-snapshot.json`, `site/playlist.js`):**
  - Replace `settings.spotifyPlaylist` (currently still the template playlist `6rmbRweMbmm9Ne6DOQiwm6`) with Priyam's own Spotify playlist URL and refresh `playlist-snapshot.json`.
- [ ] **3D Room Wall Art & Hotspots (`site/room/room.js`, `site/room/art/`):**
  - Replace the 11 leftover template posters/drawings in `site/room/art/` and the `ART` array in `site/room/room.js` (currently DkIT Students' Union / ESN DkIT posters).
  - Update the lanyard tooltip in `site/room/room.js` (`Students' Union: see my résumé` → e.g. `See my résumé`).
  - *(Optional)* Re-render the 3D room (`projA.jpg`, `projA_off.jpg`, `projB.jpg`, `poster.jpg`, `og.jpg`, `push-in.mp4`, `push-out.mp4`) in **Blender 5.x** via `room/gen3.py` + `room/build_room3.py` if replacing the posters visible on the 3D bedroom walls.
- [ ] **About Me Portrait & Badges (`site/apps/about.js`):**
  - *(Optional)* Customize the voxel portrait and highlight card SVG icons (`BADGES`) in `site/apps/about.js`.
- [ ] **Cleanup Unused Template Files (Optional):**
  - Remove or update legacy template references in `deploy-room.sh`, `site/CONTRACT.md`, `docs/`, and `media/` (build snapshots from the original project).

### 2. Vercel Hosting & Environment Setup
Vercel project settings already configured:
- **Root Directory:** `site`
- **Node.js Version:** `24.x`
- **Git Auto-Deploy:** Connected to `main` branch

Still needed in **Vercel → Project Settings → Environment Variables** (then redeploy):
- [ ] **Persistent Storage (Vercel Blob):** Create a Vercel Blob store attached to the project to set `BLOB_READ_WRITE_TOKEN` (required for `/admin` saves, guestbook entries, custom `/hi/<company>` recruiter links, and visit analytics).
- [ ] **Admin Control Panel Auth:**
  - `ADMIN_PASSWORD` — strong password for `/admin`
  - `SESSION_SECRET` — random 32+ character hex string for signing admin session cookies
- [ ] **Direct Contact Form Emails (Resend):**
  - Create a free [Resend](https://resend.com) account (using `priyamparekh.work@gmail.com` lets `onboarding@resend.dev` deliver directly to Priyam without needing a custom domain).
  - `RESEND_API_KEY` — Resend API key
  - `CONTACT_TO` — `priyamparekh.work@gmail.com`
  - `CONTACT_FROM` *(optional)* — defaults to `Priyam XP <onboarding@resend.dev>`
  - *(Without these, Contact Me falls back to opening the visitor's email app via `mailto:`.)*
- [ ] **Live Spotify Playlist Sync (Optional):**
  - `SPOTIFY_CLIENT_ID`
  - `SPOTIFY_CLIENT_SECRET`
- [ ] **Custom Domain (Optional):** Attach a custom domain in **Vercel → Project Settings → Domains**, then update `og:image` in `site/room/index.html` to the full HTTPS URL for rich link previews.

### 3. Final Handoff / Transfer to Priyam
- [ ] **GitHub Repository Transfer:** `Settings → Danger Zone → Transfer ownership` to Priyam's GitHub account (`priyamparekh010-png`).
- [ ] **Vercel Ownership Transfer:** Either transfer the Vercel project to Priyam's Vercel account, or import the transferred GitHub repo into his Vercel account with `Root Directory = site`, `Node.js = 24.x`, and the environment variables above.
