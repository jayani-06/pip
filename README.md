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

- **Start:** two names make two private links. The coach picks what they have seen the friend do, approves about three questions, and guesses which one will help most. The friend says what they need: settle a feeling, think something through, or get started. Pip brings one thing at a time, and they tap how it landed.
- **The coach's side:** results open after every three ordinary visits, together, with no dates and no words. Hard moments never show. The coach can swap a question, guess again, pack one small thing for a hard day, and practise on made-up friends.
- **The clue:** for one problem at a time, the friend can ask the coach to pick a question. Only the kind of thing and one optional line go across. The coach picks from up to five questions that fit, can't add a message, and later sees how it felt.
- **Example pair** (`#example`): made-up people played through the real rules, so one person can try both sides.
- **One coach, many people** (`#many`): eight made-up pairs on one page. No ranking, and a hard night shows as "Nothing new".
- **Pip's own pick:** when the coach answers a clue, Pip notes the question its own rule would have chosen (`pipPick` in `lib/clue.js`) and shows it only after the coach's has landed. It can't say which was better, because only one was asked.
- **How I'd find out if Pip works** (`#test`): the riskiest guess, what to measure, and what would count against it.
- **The friend's side:** what helped comes first next time. On a later visit Pip asks "Looking back, did it help?", because getting away from a problem can feel lighter too.
- **Examples:** six practice rounds with 18 guesses, and six invented friends where you watch one question work.
- **Why it works:** the papers behind each choice, and what they do not show.

## Where things are

- `lib/moves.js` nine thinking habits (six for decisions, three for hard moments), their questions, and why each works
- `lib/loop.js` the coaching: plain rules, no AI. Pip asks a question, the person taps clearer, the same, heavier, "I don't know" or "this isn't me", and that tap decides what comes next. It ends in one small step, and the next visit starts with how that step went
- `lib/nest.js` hard moments and getting started: what Pip offers, what it remembers, and the second look
- `art/friend.js` the friend's drawings: 24 scenes, 18 faces and 3 needs. Run `python3 art/render.py try- face- need-` to repaint them
- `lib/clue.js` which questions fit a clue, and what the coach has learned. `lib/example.js` plays the example pair
- `lib/practice.js` the practice rounds. Their answers are our own idea of good coaching, not checked by anyone trained in counselling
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

- **The loop:** `test/loop.test.js` walks 1.8 million paths across the six ways in. Each one ends within five questions, never repeats a question, never asks one the coach unticked, reaches a small step unless the person stops, and stops after two "heavier" taps. With a problem in mind, the coach's question is always asked (except when only looking for a smaller step). For someone who can't name it or has too much on, it waits until something feels lighter, and is asked only if it makes sense without a named problem. Someone with no motivation, or who feels empty, is never asked one. Empty rounds have three questions at most and stop at the first "heavier". That shows the rules hold, not that they help anyone.
- **Safety:** phrases (`lib/care.js`) stop a session when the sign is clear. The small model can only make Pip ask. On 35 new messages, both together caught 9 of 10 worrying ones and also asked on 3 of 25 ordinary ones. It asks at most once a round. It still misses some, so a "Not okay right now?" button and the helpline are on every writing screen. If someone has felt low for two weeks or more, or comes in low three times running, Pip suggests a doctor or counsellor and asks plainly about thoughts of not wanting to live. That screen follows published evidence that asking doesn't raise such thoughts, but no clinician has reviewed it. Clinicians should design the real thing.
- Claude wrote the training examples (`train/examples/`) and the test sentences, so these numbers are a rough guide, not a study.
- The model reads English only. Hindi and Tamil rely on phrases.
- **Not tested on people:** the scores in `lib/nest.js`, the three visits per card and the path switching are sensible guesses. No real pair has used this version.
- **18 and over:** each person is asked once. Pip can't check the answer.
- **Links:** each opens once and gives that device its own key, in a cookie the page can't read (`lib/door.js`). `test/door.test.js` tries the ways in: a reused link, a copied address, the coach opening the friend's link, a race, an expired device link, a guessed PIN. The database record is scrambled, and unlocking it takes a key from someone's device. It can't stop someone holding an unlocked phone, or someone who opens an invitation before the right person does. Pip's server still reads words while it handles them, so this isn't end-to-end encryption. No security specialist has reviewed it.
- Hindi covers the thinker's side only, and a Hindi speaker hasn't checked it yet.
- Nobody has tested Pip with real pairs yet.

## Two devices on Vercel

Live: https://pip-vercel1vers.vercel.app

Every push to `main` updates the live site. Vercel runs `node web/build.js`, serves `live/`, and runs `api/[name].js` for the two private links. Pairs are kept in an Upstash Redis database connected to the project under Storage, one record each, deleted after 90 days without use. Without a database the site still works, with both sides in one browser. Test it with `TEST_REDIS=<port> npm test` and a local redis-server.
