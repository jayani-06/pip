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

- **Start:** two names make two private links. The coach chooses what to work on and which questions Pip may ask. The friend says how they are coming in: something on their mind, something they can't name, too much at once, no motivation, empty or numb, or okay. Only the first needs writing, and the coach isn't told which it was. Then they go through it with Pip and choose what to share. Without the server, one person can try both sides with the same rules.
- **Examples:** six invented friends to practise on.
- **Why it works:** the papers behind each choice, and what they do not show.

## Where things are

- `lib/moves.js` nine thinking habits (six for decisions, three for hard moments), their questions, and why each works
- `lib/loop.js` the coaching: plain rules, no AI. Pip asks a question, the person taps clearer, the same, heavier, "I don't know" or "this isn't me", and that tap decides what comes next. It ends in one small step, and the next visit starts with how that step went
- `lib/desk.js` one pair kept in memory, for the cloud and for practising alone
- `lib/engine.js` spots a habit in a draft, guards what Pip carries, strips contact details
- `lib/care.js` notices when someone may need a person, not a question
- `lib/cues.js` phrases that show each habit, used to test the six examples
- `lib/mind.js` safety only: a small open model (Universal Sentence Encoder through EnergeticAI, Apache 2.0) on Pip's own server that looks for worrying words. It plays no part in the coaching. `node train/train.mjs` retrains it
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

- **The loop:** `test/loop.test.js` walks 1,816,301 paths across the six ways in. Each one ends within five questions, never repeats a question, never asks one the coach unticked, reaches a small step unless the person stops, and stops after two "heavier" taps. With a problem in mind, the coach's question is always asked (except when only looking for a smaller step). For someone who can't name it or has too much on, it waits until something feels lighter, and is asked only if it makes sense without a named problem. Someone with no motivation, or who feels empty, is never asked one. Empty rounds have three questions at most and stop at the first "heavier". That shows the rules hold, not that they help anyone.
- **Safety:** phrases (`lib/care.js`) stop a session when the sign is clear. The small model can only make Pip ask. On 35 new messages, both together caught 9 of 10 worrying ones and also asked on 3 of 25 ordinary ones. It asks at most once a round. It still misses some, so a "Not okay right now?" button and the helpline are on every writing screen. If someone has felt low for two weeks or more, or comes in low three times running, Pip suggests a doctor or counsellor and asks plainly about thoughts of not wanting to live. That screen follows published evidence that asking doesn't raise such thoughts, but no clinician has reviewed it. Clinicians should design the real thing.
- Claude wrote the training examples (`train/examples/`) and the test sentences, so these numbers are a rough guide, not a study.
- The model reads English only. Hindi and Tamil rely on phrases.
- **Links:** each opens once and gives that device its own key, in a cookie the page can't read (`lib/door.js`). `test/door.test.js` tries the ways in: a reused link, a copied address, the coach opening the friend's link, a race, an expired device link, a guessed PIN. The database record is scrambled, and unlocking it takes a key from someone's device. It can't stop someone holding an unlocked phone, or someone who opens an invitation before the right person does. Pip's server still reads words while it handles them, so this isn't end-to-end encryption. No security specialist has reviewed it.
- Hindi covers the thinker's side only, and a Hindi speaker hasn't checked it yet.
- Nobody has tested Pip with real pairs yet.

## Two devices on Vercel

Live: https://pip-vercel1vers.vercel.app

Every push to `main` updates the live site. Vercel runs `node web/build.js`, serves `live/`, and runs `api/[name].js` for the two private links. Pairs are kept in an Upstash Redis database connected to the project under Storage, one record each, deleted after 90 days without use. Without a database the site still works, with both sides in one browser. Test it with `TEST_REDIS=<port> npm test` and a local redis-server.
