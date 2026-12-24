# Pip

Coaching without a conversation. A coach shapes how someone thinks, and the two never talk. Pip, a small sparrow, carries one question across. The thinker sends back a feather that says how it felt, with no words.

## Run it

Needs Node 22.13 or newer.

```
npm install
npm start      # http://localhost:3000
npm test
node web/build.js   # makes site/ (no server) and live/ (what Vercel serves)
```

- **Start:** two names make two private links. The coach chooses what to work on and which questions Pip may ask. The friend writes something the coach never sees. Pip reads it, asks the best fit from the approved questions, then one follow-up. The friend chooses what to share. The coach is only asked to act when something needs changing. Without the server, one person can try both sides.
- **Examples:** six invented friends to practise on.
- **Why it works:** the papers behind each choice, and what they do not show.

## Where things are

- `lib/moves.js` nine thinking habits (six for decisions, three for hard moments), their questions, and why each works
- `lib/choose.js` Pip's judgement: which approved question fits the moment, which follow-up, and when to call the coach
- `lib/engine.js` spots a habit in a draft, guards what Pip carries, strips contact details
- `lib/care.js` notices when someone may need a person, not a question
- `lib/cues.js` the phrases that show each habit
- `lib/mind.js` a small open model (Universal Sentence Encoder through EnergeticAI, Apache 2.0) that runs on Pip's own server, so no words go to an AI company. `node train/train.mjs` retrains its classifiers
- `lib/hindi.js` the thinker's side in Hindi
- `lib/core.js` two people on two devices. The `view` function is the wall between them
- `lib/stories.js`, `lib/papers.js` the six friends and the research
- `public/ink.js` the painting on screen: a finished ink landscape with water, rain and ink drops moving on it, and a brush that paints the plants stroke by stroke
- `art/landscape.js` paints the eight landscapes pixel by pixel. `python3 art/landscape.py` saves them (needs Playwright)
- `public/thread.js` the knot in the examples
- `art/` the animals, Pip and the lotuses, drawn in code. `python3 art/render.py` repaints them (needs Playwright). It also makes older backgrounds that the site no longer uses
- `public/fx.js` petals, fireflies, ripples and sound
- `test/` runs every story through the real rules, and checks what must not cross between two people

## Put it online

`render.yaml` is set up for a free Render web service. Free instances have no lasting disk, so pairs are cleared when it restarts. The stories always work.

## Known limits

- **Safety:** phrases (`lib/care.js`) stop a session when the sign is clear. A small model (`lib/mind.js`) reads meaning and can only make Pip ask. In one test on 15 new messages with indirect signs, phrases caught 0 and both together caught 8. In a later test, after retraining, both together caught 11 of 15 different messages. Each time they also asked on 1 of 15 ordinary ones. So it still misses many, and a "Not okay right now?" button and the helpline are on every writing screen. Clinicians should design the real thing.
- **Habits:** on 45 new sentences, phrases (`lib/cues.js`) spotted 12 and both together 35, with 4 wrong hits in 162 checks. The thinker can still tap "I already thought of that".
- **Choosing a question:** the model sorted 23 of 25 new messages into the right kind of moment, against 13 with phrases alone. That shows it can sort messages, not that the chosen question helps a real person.
- Claude wrote the training examples (`train/examples/`) and the test sentences, so these numbers are a rough guide, not a study.
- The model reads English only. Hindi and Tamil rely on phrases.
- A private link is the login. Anyone who has it can open that side.
- Hindi covers the thinker's side only, and a Hindi speaker hasn't checked it yet.
- Nobody has tested Pip with real pairs yet.

## Two devices on Vercel

Live: https://pip-vercel1vers.vercel.app

Every push to `main` updates the live site. Vercel runs `node web/build.js`, serves `live/`, and runs `api/[name].js` for the two private links. Pairs are kept in an Upstash Redis database connected to the project under Storage, one record each, deleted after 90 days without use. Without a database the site still works, with both sides in one browser. Test it with `TEST_REDIS=<port> npm test` and a local redis-server.
