# Focus Forest 🍃

A cosy, mobile-first study timer. Focus, and **Pip** the red panda grows a little forest around you.

Plain HTML, CSS and JavaScript. There is no build step, no framework, no backend and no tracking.
All artwork (Pip, the habitat, decorations, icons) is hand-built inline SVG.

## Features

- **Focus timer** with subjects, 15/25/45/60-minute or custom sessions, pause, finish early and healthy breaks (a long break after every 4 sessions).
  The end time is stored, so the timer stays accurate when the app is minimised, the phone locks or the page reloads.
- **Pip** blinks, breathes and sways. Reads beside you while you focus, sips tea on breaks, cheers when you finish, and reacts when tapped.
  Five unlockable accessories: Leaf Crown, Scholar Glasses, Cosy Scarf, Explorer Hat, Starlight Cape.
- **Habitat** with six stages, driven by Leaves (1 Leaf per completed focus minute):
  Woodland clearing (0) → Sprouting garden (25) → Growing woodland (60) → Forest sanctuary (120) → Enchanted forest (240) → Explorer's paradise (480).
  Nine decorations unlock along the way. The sky follows the time of day, or pick dawn, day, dusk or night.
- **Nothing is ever lost.** Missing days only resets the streak counter. Leaves, plants, decorations and accessories are permanent.
  One rest day between study days is forgiven.
- **Cinematic moments** for session complete, stage unlock and special rewards (about 4–5 s, always skippable, instant with reduced motion).
- **Stats**: daily goal, streak, 7-day / 30-day charts, 5-week consistency map, personal records, time by subject, recent sessions.
- **Challenges** shared as links plus a downloadable result card. Everything is **self-reported** (see below).
- **Offline-first PWA**: installable, works with no connection, data kept in `localStorage`, JSON export / import.

## Showcase Mode (for demos)

Open **Settings → Enter Showcase Mode**, or visit `#/showcase`. It loads a separate sample profile
(455 Leaves, a decorated Pip, three weeks of sample stats, a sample challenge) stored under its own key,
so your real progress is never read or changed.

Suggested demo: press **5s focus**. The timer completes in five seconds (counted as a 30-minute session), then
you get the session celebration → the *Explorer's paradise* stage unlock → the *Starlight Cape* special reward.
The banner's **Controls** button can replay each moment on its own, open a sample challenge invite or reset the profile.

## Challenges are self-reported

There is no server, so results cannot be verified and there is no live leaderboard or multiplayer.
A challenge (title, goal, days, nickname and optionally the sender's current result) is packed into the link
(`#/join/<base64url>`). Opening it lets a friend accept it and track progress against *their own* sessions on the honour system.
Everything is labelled **Self-reported · not verified**, and invite text is sanitised before it is shown.

## Run locally

```bash
python3 -m http.server 8000   # or any static server
# open http://localhost:8000
```

## Deploy (GitHub Pages)

`.github/workflows/pages.yml` deploys on every push to `main`: it syntax-checks the scripts, stamps the service-worker cache
with the commit id (so every release refreshes the offline cache) and publishes through the official Pages actions.
In the repository, set **Settings → Pages → Source: GitHub Actions** once.
All paths are relative, so it works under `https://<user>.github.io/focus-forest/`.

## Known limits

- Notifications only fire while the app stays open in the background; without a server they cannot wake a closed app.
  If a session ends while the app is closed, it is recorded and celebrated the next time you open it.
- Data lives on one device. Use Export / Import to move it.

## Ideas for later

Friend leaderboards with an optional backend, more companions and seasons, a per-subject heat-map, ambient soundscapes, app-store wrapper.
