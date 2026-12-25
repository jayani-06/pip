# Pip: One Loop, Two Learners

**Coaching without a conversation.** A coach helps a friend think, and the two never talk. The friend shares a small clue. The coach can only answer by picking a question. Pip, a small sparrow, asks it in private, and the coach finds out if it helped. Both of them learn.

| Try it | What you'll see |
|---|---|
| [The example pair](https://pip-vercel1vers.vercel.app/#example) | Be the coach, then the friend, on your own, in about two minutes |
| [One coach, eight people](https://pip-vercel1vers.vercel.app/#many) | What it could look like for a trained coach |
| [How I'd find out if Pip works](https://pip-vercel1vers.vercel.app/#test) | My riskiest guess, and what would prove me wrong |
| [With a real friend](https://pip-vercel1vers.vercel.app) | Two private links, one each |

<p><img src="docs/coach-picks.webp" width="49%" alt="The coach sees a one-line clue and picks one of five questions"> <img src="docs/one-coach-many.webp" width="49%" alt="One coach's page with eight made-up people, grouped by who is waiting"></p>

## Four files worth reading

1. **`lib/core.js`**: the wall. `view()` lists everything each person may see. Nothing else crosses.
2. **`lib/clue.js`**: the clue, what the coach has learned, and the question Pip would have picked itself.
3. **`lib/loop.js`**: the coaching. Plain rules, no AI.
4. **`test/clue.test.js`** and **`test/wall.test.js`**: checks that private words stay private.

## How it works, technically

**1. What happens when someone sends something**

```mermaid
flowchart TD
  F["Friend's browser"] -->|"writes or taps"| API
  C["Coach's browser"] -->|"picks a question"| API
  API["Pip's server<br/>api/[name].js"] --> DOOR{"Does this device hold<br/>the right key?<br/>lib/door.js"}
  DOOR -->|"no"| STOP["Nothing opens"]
  DOOR -->|"yes"| ROLE{"Who sent it?"}
  ROLE -->|"coach"| RULES
  ROLE -->|"friend"| SAFE{"Safety check on the words<br/>phrases: lib/care.js<br/>small AI model: lib/mind.js"}
  SAFE -->|"worrying"| HELP["Pauses before saving,<br/>checks in, shows a helpline"]
  HELP -.->|"unclear sign, and the friend says they're okay"| RULES
  SAFE -->|"nothing found"| RULES["Pip's rules, no AI<br/>lib/core.js, lib/loop.js, lib/clue.js"]
  RULES --> DB[("Upstash Redis<br/>one encrypted record per pair")]
  DB --> VIEW{"The wall<br/>view() in lib/core.js"}
  VIEW -->|"friend's view"| FV["Their own words and next question"]
  VIEW -->|"coach's view"| CV["Kind of problem and one optional line,<br/>how the question felt once the friend finishes,<br/>and only the words the friend shares.<br/>Never that they stopped"]
  classDef ai fill:#efe3fb,stroke:#6b5b95,color:#2f2a48
  classDef rule fill:#cfe9df,stroke:#2f6b5c,color:#2f2a48
  classDef wall fill:#fcecc0,stroke:#b3862f,color:#2f2a48
  class SAFE,HELP ai
  class RULES rule
  class VIEW,DOOR wall
```

Green is plain rules. Purple is the safety check, the only place AI is used. Yellow is where Pip decides who may open or see something.

**2. How a visit goes, and how it can stop**

```mermaid
flowchart TD
  W["A question is ready,<br/>from the coach or from Pip"] --> O{"Use it now?"}
  O -->|"not today"| QUIET["The visit ends in one tap.<br/>Nothing is sent, and<br/>the coach isn't told"]
  O -->|"yes"| Q["Pip asks a question<br/>'You don't have to finish this'"]
  Q --> T{"How did it feel?"}
  Q -->|"that's enough for today"| QUIET
  T -->|"clearer"| ON["Move on to the next stage"]
  T -->|"the same, or<br/>this isn't me"| AGAIN["Try another way in"]
  T -->|"I don't know"| EASY["Ask something easier"]
  T -->|"heavier"| H{"Second heavier tap?"}
  H -->|"no"| GENTLE["Ask something gentler"]
  H -->|"yes"| REST["Pip stops, so they can rest"]
  ON --> M{"Small step reached,<br/>or five questions asked?"}
  AGAIN --> M
  EASY --> M
  GENTLE --> M
  M -->|"no"| Q
  M -->|"yes"| DEEP["If the visit went gently, they can tap what changed,<br/>or what they're still unsure about.<br/>Or skip it"]
  DEEP --> SHARE["The friend chooses what to share.<br/>'Nothing I wrote' is already picked"]
  REST --> SHARE
  SHARE --> BOX["Pip lists exactly<br/>what the coach will see"]
  BOX -->|"finish"| SENT["The coach gets only that list"]
  BOX -->|"skip and stop here"| QUIET
  classDef rule fill:#cfe9df,stroke:#2f6b5c,color:#2f2a48
  classDef soft fill:#fcecc0,stroke:#b3862f,color:#2f2a48
  classDef share fill:#efe3fb,stroke:#6b5b95,color:#2f2a48
  class ON,AGAIN,EASY,DEEP rule
  class GENTLE,REST,QUIET soft
  class SHARE,BOX,SENT share
```

Green is how Pip picks the next question. Yellow is slowing down or stopping. Purple is sharing.

The coach picks from a list where each question has one line on what it does. After three ordinary visits, the coach also sees how clear things felt before and after, without dates.

This is the usual path. Someone who feels empty or has no motivation gets shorter rounds that stop at the first "heavier", and hard moments like panic follow their own rules in `lib/nest.js`.

## What this doesn't show

I've tried Pip with real pairs, but that isn't a study. The tests show that the rules hold, not that they help anyone. It isn't therapy, and clinicians should design the safety part before real use. More under [Known limits](#known-limits).

## About

Designed and directed by Pu Jayani for the Wysa product internship, Problem 1.

**Who did what**

- **Pu Jayani:** the idea, the product decisions, the art direction, and trying Pip with real pairs and hand drew each and every art in kleki art platform.
- **Claude (AI):** helped correct the  errors code, closed the gaps,  and made the commits. 

The coaching uses no AI. One small open model looks for worrying words, for safety only.

## The art

The scenes, landscapes, plants, bridge, characters and faces on the site were painted in [Kleki](https://kleki.com), a free painting app, with its pen, blend brush, chalk tip, lasso and layers. Full-size versions are in [`kleki art/`](kleki%20art). The brush lettering is Ma Shan Zheng, a free font (SIL Open Font License). The movement is code: blinking, flying, plants growing in and swaying, water, rain and petals.

![Pip and friends](kleki%20art/cast.webp)

![Scenes painted in Kleki](kleki%20art/overview.webp)

## Run it

Needs Node 22.13 or newer.

```
npm install
npm start           # http://localhost:3000
npm test
node web/build.js   # makes site/ (no server) and live/ (what Vercel serves)
```

- **Start:** two names make two private links. The coach picks what they have seen the friend do, approves about three questions, and guesses which one will help most. The friend says what they need: settle a feeling, think something through, or get started. Pip brings one thing at a time, and they tap how it landed.
- **The coach's side:** results open after every three ordinary visits, together, with no dates and no words. Hard moments never show. The coach can swap a question, guess again, pack one small thing for a hard day, and practise on made-up friends.
- **The clue:** for one problem at a time, the friend can ask the coach to pick a question. Only the kind of thing and one optional line go across. The coach picks from up to five questions that fit, can't add a message, and later sees how it felt.
- **Example pair** (`#example`): made-up people played through the real rules, so one person can try both sides.
- **One coach, many people** (`#many`): eight made-up pairs on one page. No ranking, and a hard night shows as "Nothing new".
- **Stopping:** "That's enough for today" ends a visit in one tap, and a waiting question can be turned down. The coach isn't told. Their side looks the same whether a question was opened, stopped, turned down or left alone (`test/clue.test.js`). The cost is that a coach sometimes hears nothing and won't know why.
- **Better questions, not more:** a visit is still five questions at most. A worry that won't stop can meet "What are you assuming here?", and a decision can meet three points of view at once. When a visit went gently, the last screen asks "Did anything change in how you see it?" The friend can tap one or skip it: they see it differently, questioned something they'd assumed, found another possibility, know why this step, or are still unsure. They write one line beside what they started with, and it's kept privately under "How my thinking has changed". It never appears after anything heavier, on a low or hard day, or two visits running (`calm` and `deeper` in `lib/loop.js`).
- **Feeling helped and thinking better are kept apart:** a tap says how a question felt. A closing line is the friend's own account of what changed, and it's offered even when nothing feels clearer, because doubting an assumption can feel worse. Neither one is proof. The only check on reasoning is a new problem answered without Pip, compared without knowing which answer came first. The three are never added together (`#test`).
- **What the coach hopes for:** after picking a question, the coach can write what they hope the friend will notice. Only the coach sees it, and it comes back beside how the question felt.
- **Pip's own pick:** when the coach answers a clue, Pip notes the question its own rule would have chosen (`pipPick` in `lib/clue.js`) and shows it only after the coach's has landed. It can't say which was better, because only one was asked.
- **How I'd find out if Pip works** (`#test`): the riskiest guess, what to measure, and what would count against it.
- **The friend's side:** what helped comes first next time. On a later visit Pip asks "Looking back, did it help?", because getting away from a problem can feel lighter too.
- **Examples:** six practice rounds with 18 guesses, and six invented friends where you watch one question work.
- **Why it works:** the papers behind each choice, and what they do not show.

## Where things are

- `lib/moves.js` nine thinking habits (six for decisions, three for hard moments), their questions, and why each works
- `lib/loop.js` the coaching: plain rules, no AI. Pip asks a question, the person taps clearer, the same, heavier, "I don't know" or "this isn't me", and that tap decides what comes next. It ends in one small step, and the next visit starts with how that step went
- `lib/nest.js` hard moments and getting started: what Pip offers, what it remembers, and the second look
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
- `public/ink.js` the moving background: water, rain and ripples over the landscape pictures
- `public/thread.js` the knot in the examples
- `public/fx.js` petals, fireflies, ripples and sound
- `test/` runs every story through the real rules, and checks what must not cross between two people

## Put it online

`render.yaml` is set up for a free Render web service. Free instances have no lasting disk, so pairs are cleared when it restarts. The stories always work.

## Known limits

- **The loop:** `test/loop.test.js` walks 1.8 million paths across the six ways in. Each one ends within five questions, never repeats a question, never asks one the coach unticked, reaches a small step unless the person stops, and stops after two "heavier" taps. With a problem in mind, the coach's question is always asked (except when only looking for a smaller step). For someone who can't name it or has too much on, it waits until something feels lighter, and is asked only if it makes sense without a named problem. Someone with no motivation, or who feels empty, is never asked one. Empty rounds have three questions at most and stop at the first "heavier". That shows the rules hold, not that they help anyone.
- **Safety:** phrases (`lib/care.js`) stop a session when the sign is clear. The small model can only make Pip ask. On 35 new messages, both together caught 9 of 10 worrying ones and also asked on 3 of 25 ordinary ones. It asks at most once a round. It still misses some, so a "Not okay right now?" button and the helpline are on every writing screen. If someone has felt low for two weeks or more, or comes in low three times running, Pip suggests a doctor or counsellor and asks plainly about thoughts of not wanting to live. That screen follows published evidence that asking doesn't raise such thoughts, but no clinician has reviewed it. Clinicians should design the real thing.
- The training examples (`train/examples/`) and the test sentences are made up, so these numbers are a rough guide, not a study.
- The model reads English only. Hindi and Tamil rely on phrases.
- **Not measured:** the scores in `lib/nest.js`, the three visits per card and the path switching are sensible guesses. Trying Pip with a few pairs can't show whether they're right. The same goes for the deeper questions: nobody has tested yet whether they lead to better thinking.
- **18 and over:** each person is asked once. Pip can't check the answer.
- **Links:** each opens once and gives that device its own key, in a cookie the page can't read (`lib/door.js`). `test/door.test.js` tries the ways in: a reused link, a copied address, the coach opening the friend's link, a race, an expired device link, a guessed PIN. The database record is scrambled, and unlocking it takes a key from someone's device. It can't stop someone holding an unlocked phone, or someone who opens an invitation before the right person does. Pip's server still reads words while it handles them, so this isn't end-to-end encryption. No security specialist has reviewed it.
- Hindi covers the thinker's side only, and a Hindi speaker hasn't checked it yet.
- Pip has been tried with real pairs, and people have told it helps

## Two devices on Vercel

Live: https://pip-vercel1vers.vercel.app

Every push to `main` updates the live site. Vercel runs `node web/build.js`, serves `live/`, and runs `api/[name].js` for the two private links. Pairs are kept in an Upstash Redis database connected to the project under Storage, one record each, deleted after 90 days without use. Without a database the site still works, with both sides in one browser. Test it with `TEST_REDIS=<port> npm test` and a local redis-server.
