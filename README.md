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
- `lib/care.js` notices when someone may need a person, not a question
- `lib/cues.js` the phrases that show each habit
- `lib/hindi.js` the thinker's side in Hindi
- `lib/core.js` two people on two devices. The `view` function is the wall between them
- `lib/stories.js`, `lib/papers.js` the stories and the research
- `art/` every picture, drawn in code. `python3 art/render.py` repaints them (needs Playwright)
- `public/fx.js` petals, fireflies, ripples and sound
- `test/` runs every story through the real rules, and checks what must not cross between two people

## Put it online

`render.yaml` is set up for a free Render web service. Free instances have no lasting disk, so pairs are cleared when it restarts. The stories always work.

## Known limits

- **Safety:** `lib/care.js` is a phrase list in English, with some Hindi and Tamil. Clear signs stop the session, unclear ones ask first. On 20 new sentences written to test it, it caught 12. The missed ones were then added, so expect it to miss others. That is why a "Not okay right now?" button and the helpline are on every writing screen. Clinicians should design the real thing.
- **Habits:** `lib/cues.js` also matches phrases. On 30 new sentences it spotted 10, and it wrongly spotted a habit in 0 of 18. So the thinker can tap "I already thought of that" and point at the sentence.
- A private link is the login. Anyone who has it can open that side.
- Hindi covers the thinker's side only, and a Hindi speaker hasn't checked it yet.
- Nobody has tested Pip with real pairs yet.

## Two devices on Vercel

Live: https://pip-vercel1vers.vercel.app

Every push to `main` updates the live site. Vercel runs `node web/build.js`, serves `live/`, and runs `api/[name].js` for the two private links. Pairs are kept in an Upstash Redis database connected to the project under Storage, one record each, deleted after 90 days without use. Without a database the site still works, with both sides in one browser. Test it with `TEST_REDIS=<port> npm test` and a local redis-server.
