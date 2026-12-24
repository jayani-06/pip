// The six thinking habits a coach can choose from.
// hint:   how a coach's free-text note maps to the move.
// anchor: which of the thinker's sentences is worth pointing back at when the move is missing.
// ask:    wordings per tone. Every one asks; none of them tells.
export const MOVES = [
  {
    id: 'options', sees: 'Jumps to one answer', short: 'Look past the first idea', name: 'Looks past the first option',
    coachHint: 'They jump to one answer and defend it.',
    hint: /\b(first (idea|option|answer|solution)|jump\w*|options?|alternativ\w*|tunnel|only one|rush\w*|fixat\w*|narrow)\b/i,
    anchor: /\b(going to|will|i'll|decided|want to|plan to|have to|need to|must)\b/i,
    ask: {
      gentle: ['If that choice vanished tomorrow, what would you do instead?', 'What else was on the table, even briefly?'],
      direct: ['Name two other ways to handle this. What does each one get you?', 'What option are you leaving out, and why?'],
    },
  },
  {
    id: 'facts', sees: 'Treats guesses as facts', short: 'Know or guess?', name: 'Separates knowing from guessing',
    coachHint: 'They state guesses as if they were facts.',
    hint: /\b(assum\w*|facts?|evidence|guess\w*|certain\w*|proof|conclusions?|overconfiden\w*|checks?)\b/i,
    anchor: /\b(clearly|obviously|definitely|always|never|everyone|nobody|no one|will|because|thinks?|wants?|hates?)\b/i,
    ask: {
      gentle: ['Which part of this do you know, and which part are you filling in?', 'How did you come to know this?'],
      direct: ['What here is a guess? What would turn it into a fact?', 'Split this in two: what you have seen, and what you have concluded.'],
    },
  },
  {
    id: 'view', sees: 'Only sees their own side', short: 'See their side', name: "Takes the other person's view",
    coachHint: 'They only tell it from their own side.',
    hint: /\b(other (person|people|side)\w*|perspectives?|point of view|empath\w*|defensive|blam\w*|own side|stakeholders?|listen\w*)\b/i,
    anchor: /\b(he|she|they|him|her|them|manager|boss|friend|team|parents?|client|customers?|professor)\b/i,
    ask: {
      gentle: ['If the other person described this situation, what would they say first?', 'What might make their reaction reasonable?'],
      direct: ['Argue the other side for a moment. What is their strongest point?', 'What does the other person stand to lose here?'],
    },
  },
  {
    id: 'wrong', sees: 'Won’t change their mind', short: 'What would change my mind?', name: 'Says what would change their mind',
    coachHint: 'Once decided, nothing shifts them.',
    hint: /\b(stubborn\w*|change (his|her|their) mind|confirmation|bias\w*|rigid|stuck|dig\w* in|won'?t (move|budge)|sunk)\b/i,
    anchor: /\b(sure|certain|definitely|decided|best|right|only|clearly|going to)\b/i,
    ask: {
      gentle: ['What could you learn this week that would make you rethink this?', 'What would make you choose differently?'],
      direct: ['What evidence would prove this wrong?', 'At what point would you drop this plan?'],
    },
  },
  {
    id: 'cost', sees: 'Doesn’t see the risk', short: 'Count the cost', name: 'Weighs the cost of being wrong',
    coachHint: "They don't notice what is hard to undo.",
    hint: /\b(risk\w*|consequence\w*|reckless|impulsiv\w*|worst|downside|undo|irreversible|cost|overthink\w*)\b/i,
    anchor: /\b(said yes|i'll|quit|leave|spend|tell|send|sign|accept|reject|say no|say yes|cut|launch|going to|will)\b/i,
    ask: {
      gentle: ['If this turns out badly, what is hard to undo and what is easy?', 'What is the realistic bad outcome, and could you live with it?'],
      direct: ['What does being wrong cost, and who pays for it?', 'Which part of this can you not take back?'],
    },
  },
  {
    id: 'test', sees: 'Goes all in, or does nothing', short: 'Try it small first', name: 'Finds a small test first',
    coachHint: 'They go all in, or do nothing.',
    hint: /\b(tests?|experiment\w*|small step|all in|all or nothing|procrastinat\w*|paraly\w*|perfection\w*|delay\w*|commit\w*)\b/i,
    anchor: /\b(i'll|all|whole|entire|completely|quit|launch|redesign|going to|will|start)\b/i,
    ask: {
      gentle: ['What is the smallest version of this you could learn from?', 'What could you find out before choosing?'],
      direct: ['What could you test in two days that would tell you the most?', 'What is one step you could take now and still turn back from?'],
    },
  },
];

export const moveById = Object.fromEntries(MOVES.map((m) => [m.id, m]));
export const wording = (id, variant = 0) => { const a = [...moveById[id].ask.gentle, ...moveById[id].ask.direct]; return a[Math.abs(variant) % a.length]; };
// Pip's feathers: the thinker's voice, without a single word crossing.
export const FEEL = {
  helped: { name: 'It helped', pip: 'I’ll bring more like this one.', coach: 'The question helped. Keep going.' },
  much: { name: 'Too much today', pip: 'That’s okay. Next time I’ll ask it another way.', coach: 'It felt like too much. Pip will ask it another way next time.' },
  notme: { name: 'This isn’t me', pip: 'Fair. I’ll tell the coach this habit may not fit you.', coach: 'This habit didn’t feel like them. You may have read them wrong, so try another one.' },
};
