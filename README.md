# Pip

Coaching without a conversation. A coach shapes how someone thinks, and the two never talk. Pip, a small sparrow, carries one question across. The thinker sends back a feather that says how it felt, with no words.

## Run it

Needs Node 22.13 or newer. There is nothing to install.

```
npm start      # http://localhost:3000
npm test
node web/build.js   # makes site/ (no server) and live/ (what Vercel serves)
```

- **Stories:** six invented people, eight short scenes each, played with taps.
- **Try your own:** on the server version, two people get a private link each. On the website version, two people share one device.
- **Why it works:** the papers behind each choice, and what they do not show.

## Where things are

- `lib/moves.js` six thinking habits and their questions
- `lib/engine.js` spots a habit in a draft, guards what Pip carries, strips contact details
- `lib/core.js` two people on two devices. The `view` function is the wall between them
- `lib/stories.js`, `lib/papers.js` the stories and the research
- `art/` every picture, drawn in code. `python3 art/render.py` repaints them (needs Playwright)
- `public/fx.js` petals, fireflies, ripples and sound
- `test/` runs every story through the real rules, and checks what must not cross between two people

## Put it online

`render.yaml` is set up for a free Render web service. Free instances have no lasting disk, so pairs are cleared when it restarts. The stories always work.

## Known limits

- Habits are spotted by matching phrases. It misses some, and sometimes sees one that is not there.
- A private link is the login.
- The distress check is a short list of English phrases, not a safety system.
- Nobody has tested Pip with real pairs yet.

## Two devices on Vercel

Live: https://pip-vercel1vers.vercel.app

Every push to `main` updates the live site. Vercel runs `node web/build.js`, serves `live/`, and runs `api/[name].js` for the two private links. Pairs are kept in an Upstash Redis database connected to the project under Storage, one record each, deleted after 90 days without use. Without a database the site still works, with both sides in one browser. Test it with `TEST_REDIS=<port> npm test` and a local redis-server.
