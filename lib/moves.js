// The thinking habits a coach can choose from: six for decisions, three for when it gets hard.
// start:  the question Pip offers first. why: one line that teaches the coach what the question does.
// hint:   how a coach's free-text note maps to the move.
// anchor: which of the thinker's sentences is worth pointing back at when the move is missing.
// ask:    wordings per tone. Every one asks; none of them tells.
export const MOVES = [
  {
    id: 'options', group: 'decide', start: 0, aim: 'Gets them to a second option.', why: 'It takes the first idea off the table, so a second has to appear.', sees: 'Jumps to one answer', short: 'Look past the first idea', name: 'Looks past the first option',
    coachHint: 'They jump to one answer and defend it.',
    hint: /\b(first (idea|option|answer|solution)|jump\w*|options?|alternativ\w*|tunnel|only one|rush\w*|fixat\w*|narrow)\b/i,
    anchor: /\b(going to|will|i'll|decided|want to|plan to|have to|need to|must)\b/i,
    ask: {
      gentle: ['If that choice vanished tomorrow, what would you do instead?', 'What else was on the table, even briefly?'],
      direct: ['Name two other ways to handle this. What does each one get you?', 'What option are you leaving out, and why?'],
    },
  },
  {
    id: 'facts', group: 'decide', start: 0, aim: 'Separates what happened from what they’re assuming.', why: 'It splits what they saw from what they added.', sees: 'Treats guesses as facts', short: 'Know or guess?', name: 'Separates knowing from guessing',
    coachHint: 'They state guesses as if they were facts.',
    hint: /\b(assum\w*|facts?|evidence|guess\w*|certain\w*|proof|conclusions?|overconfiden\w*|checks?)\b/i,
    anchor: /\b(clearly|obviously|definitely|always|never|everyone|nobody|no one|will|because|thinks?|wants?|hates?)\b/i,
    ask: {
      gentle: ['Which part of this do you know, and which part are you filling in?', 'How did you come to know this?'],
      direct: ['What here is a guess? What would turn it into a fact?', 'Split this in two: what you have seen, and what you have concluded.', 'What are you assuming here? What would change if it wasn’t true?'],
    },
  },
  {
    id: 'view', group: 'decide', start: 4, aim: 'Helps them see it from the other person’s side.', why: 'Guessing what someone thinks doesn’t make us more accurate. Asking them does.', sees: 'Only sees their own side', short: 'See their side', name: "Takes the other person's view",
    coachHint: 'They only tell it from their own side.',
    hint: /\b(other (person|people|side)\w*|perspectives?|point of view|empath\w*|defensive|blam\w*|own side|stakeholders?|listen\w*)\b/i,
    anchor: /\b(he|she|they|him|her|them|manager|boss|friend|team|parents?|client|customers?|professor)\b/i,
    ask: {
      gentle: ['If the other person described this situation, what would they say first?', 'What might make their reaction reasonable?'],
      direct: ['Argue the other side for a moment. What is their strongest point?', 'What does the other person stand to lose here?', 'What don’t you know about their side, and what could you ask them?', 'How would you, the other person, and someone with no side each describe this? Where do they differ?'],
    },
  },
  {
    id: 'wrong', group: 'decide', start: 4, aim: 'Loosens a view they’re holding tightly.', why: 'Listing two reasons against yourself loosens a first impression.', sees: 'Won’t change their mind', short: 'What would change my mind?', name: 'Says what would change their mind',
    coachHint: 'Once decided, nothing shifts them.',
    hint: /\b(stubborn\w*|change (his|her|their) mind|confirmation|bias\w*|rigid|stuck|dig\w* in|won'?t (move|budge)|sunk)\b/i,
    anchor: /\b(sure|certain|definitely|decided|best|right|only|clearly|going to)\b/i,
    ask: {
      gentle: ['What could you learn this week that would make you rethink this?', 'What would make you choose differently?'],
      direct: ['What evidence would prove this wrong?', 'At what point would you drop this plan?', 'What are two reasons you might be wrong about this?'],
    },
  },
  {
    id: 'cost', group: 'decide', start: 4, aim: 'Helps them spot a risk before it happens.', why: 'Looking back from an imagined failure makes people less overconfident.', sees: 'Doesn’t see the risk', short: 'Count the cost', name: 'Weighs the cost of being wrong',
    coachHint: "They don't notice what is hard to undo.",
    hint: /\b(risk\w*|consequence\w*|reckless|impulsiv\w*|worst|downside|undo|irreversible|cost|overthink\w*)\b/i,
    anchor: /\b(said yes|i'll|quit|leave|spend|tell|send|sign|accept|reject|say no|say yes|cut|launch|going to|will)\b/i,
    ask: {
      gentle: ['If this turns out badly, what is hard to undo and what is easy?', 'What is the realistic bad outcome, and could you live with it?'],
      direct: ['What does being wrong cost, and who pays for it?', 'Which part of this can you not take back?', 'It’s a month from now and this went badly. What went wrong, and which part was in your hands?'],
    },
  },
  {
    id: 'test', group: 'decide', start: 0, aim: 'Turns a big decision into a small test.', why: 'It makes the step small enough to undo.', sees: 'Goes all in, or does nothing', short: 'Try it small first', name: 'Finds a small test first',
    coachHint: 'They go all in, or do nothing.',
    hint: /\b(tests?|experiment\w*|small step|all in|all or nothing|procrastinat\w*|paraly\w*|perfection\w*|delay\w*|commit\w*)\b/i,
    anchor: /\b(i'll|all|whole|entire|completely|quit|launch|redesign|going to|will|start)\b/i,
    ask: {
      gentle: ['What is the smallest version of this you could learn from?', 'What could you find out before choosing?'],
      direct: ['What could you test in two days that would tell you the most?', 'What is one step you could take now and still turn back from?', 'What in you might get in the way, and what will you do when it shows up?'],
    },
  },
  {
    id: 'stuck', group: 'hard', start: 0, aim: 'Reminds them of a time they coped.', why: 'Remembering a time they coped lifts the mood.', sees: 'Feels stuck, or gives up', short: 'Find what already works', name: 'Finds what already works',
    coachHint: 'They only see the problem.',
    hint: /\b(stuck|gives? up|hopeless|helpless|can'?t cope|no way out|defeated)\b/i,
    anchor: /\b(can'?t|cannot|never|always|no point|give up|stuck|nothing|impossible|useless)\b/i,
    ask: {
      gentle: ['When have you got through something like this before? What did you do?', 'When is this even a little easier? What is different then?'],
      direct: ['Say you woke up tomorrow and this was sorted. What would you notice first?', 'What is one part of this that is already working?'],
    },
  },
  {
    id: 'harsh', group: 'hard', start: 0, aim: 'Helps them be as kind to themselves as to a friend.', why: 'People think more wisely about a friend’s problem than their own.', sees: 'Is hard on themselves', short: 'Talk like a friend', name: 'Is as fair to themselves as to a friend',
    coachHint: 'They say things to themselves they would never say to a friend.',
    hint: /\b(hard on (him|her|them)sel\w+|self[- ]?critic\w*|blames? (him|her|them)sel\w+|perfectionis\w*|beats? (him|her|them)sel\w+ up)\b/i,
    anchor: /\b(i'?m (so|such|just|not)|i am (so|such|just|not)|my fault|i failed|i ruin\w*|stupid|useless|loser|embarrass\w*|i always|i never)\b/i,
    ask: {
      gentle: ['If a friend wrote this to you, what would you say back?', 'Which part of this was never up to you?'],
      direct: ['Someone younger is in this exact spot. What advice would you give them?', 'What would a fair person say you did well here?'],
    },
  },
  {
    id: 'spiral', group: 'hard', start: 0, aim: 'Swaps a spiral for one plain detail.', why: 'Plain details leave a spiral less room than “why me”.', sees: 'Overthinks and spirals', short: 'Get specific', name: 'Gets specific instead of spiralling',
    coachHint: 'One small thing turns into everything.',
    hint: /\b(overthink\w*|spiral\w*|catastroph\w*|ruminat\w*|worst case|goes round)\b/i,
    anchor: /\b(what if|everything|everyone|always|never|why (do|does|did|is|am)|keep thinking|ruined|whole life|going to|will)\b/i,
    ask: {
      gentle: ['What happened, step by step, the way a camera would show it?', 'Ten years from now, how would you feel about this? What will have faded?'],
      direct: ['What is the very next thing you could do, and when?', 'What was the first sign this was going wrong? What would you do at that point next time?'],
    },
  },
];

export const moveById = Object.fromEntries(MOVES.map((m) => [m.id, m]));
export const wording = Object.assign((id, variant = 0) => { const a = [...moveById[id].ask.gentle, ...moveById[id].ask.direct]; return a[Math.abs(variant) % a.length]; }, { count: (id) => moveById[id].ask.gentle.length + moveById[id].ask.direct.length });
// Pip's feathers: the thinker's voice, without a single word crossing.
export const FEEL = {
  helped: { name: 'It helped', pip: 'I’ll bring more like this one.', coach: 'The question helped. Keep going.' },
  much: { name: 'Too much today', pip: 'That’s okay. Next time I’ll ask it another way.', coach: 'It felt like too much. Pip will ask it another way next time.' },
  notme: { name: 'This isn’t me', pip: 'Fair. I’ll tell the coach this habit may not fit you.', coach: 'This habit didn’t feel like them. You may have read them wrong, so try another one.' },
};
