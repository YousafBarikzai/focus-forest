# Focus Forest: Woodland Kingdom

A cosy, mobile-first study timer that builds a pixel-art village. Focus, and **Pip** the red panda turns your study time into a little woodland kingdom.

Plain HTML, CSS and JavaScript. There is no build step, no framework, no backend and no tracking.
All artwork (characters, buildings, terrain, items, the display font) is original and drawn by code at run time. All sound is synthesised in the browser.

## Studying comes first

- **Focus timer** with subjects, preset or custom lengths, pause, finish early and healthy breaks.
  The end time is stored, so the timer stays accurate when the app is minimised, the phone locks or the page reloads.
- **Distraction-free Focus screen**: the tabs step aside while you study, the world goes calm, and the village waits until your break.
- **Stats**: daily goal, streak, 7-day / 30-day charts, consistency map, personal records, time by subject.
- **Nothing is ever lost.** Missing days only resets the streak counter. Quests and expeditions have no deadlines.

## The village

- **Leaves** (1 per completed focus minute) are lifetime progress. They open new land at 0 / 25 / 60 / 120 / 240 / 480 and are never spent.
- **Acorns and Timber** are building materials, earned by the same sessions (2 Acorns a minute, 1 Timber per 5 minutes, plus bonuses and quests). No purchases, no chance-based rewards.
- **Build**: 10 buildings with 3 visible levels each, and 69 decorations, paths, fences, gardens and trees. Place, move and remove with full refunds.
- **Pip** walks where you tap and studies, sleeps, fishes, gardens, relaxes and celebrates. 42 accessories in an animated dressing room.
- **12 villagers** with their own homes, personalities and optional quests, plus your own custom quests and study projects tied to a subject.
- **5 places to discover** by studying: Autumn Hollow, Bamboo Grove, Snowfall Village, Starlight Valley and Crystal Caverns, each with 5 hidden finds.
- **Collection book**, day and night, four seasons, weather, and ambient sound with a slider for each layer.

## Showcase Mode (for demos)

Open **Settings → Enter Showcase Mode**, or visit `#/showcase`. It loads a developed sample village stored under its own key, so your real progress is never read or changed.
Press **5s focus**: the timer completes in five seconds (counted as a 30-minute session), then new land opens, Snowfall Village is discovered and the Starlight Cape is revealed.
**Controls** jumps to every other highlight, including a building upgrade, the dressing room and the other places.

## Challenges are self-reported

There is no server, so results cannot be verified and there is no live leaderboard or multiplayer.
A challenge (title, goal, days, nickname and optionally the sender's current result) is packed into the link
(`#/join/<base64url>`). Opening it lets a friend accept it and track progress against *their own* sessions on the honour system.
Everything is labelled **Self-reported · not verified**, and invite text is sanitised before it is shown.

## Code map

`state.js` (saves, migration) · `timer.js` · `catalog.js` (items, prices, quests, rules) · `world.js` (terrain) · `engine.js` (canvas engine, movement, placement) ·
`px.js` `nature.js` `buildings.js` `chars.js` `decor.js` `pix.js` (pixel art) · `village.js` (village screens) · `views.js` (focus, stats, friends) · `fx.js` (celebrations, sounds) · `ambient.js`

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
- Version 1 saves are upgraded in place, and the untouched original is kept under `ff:v1:pre-kingdom`.
- Data lives on one device. Use Export / Import to move it.

## Ideas for later

Friend leaderboards with an optional backend, more companions and seasons, a per-subject heat-map, ambient soundscapes, app-store wrapper.
