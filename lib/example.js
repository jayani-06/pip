// A made-up pair, played through the real rules, so someone on their own can see what a coach sees after a few weeks.
const THINK = [
  ['Riya left me out of the plan for the trip and everyone else knew about it.', 'person', { 1: 'heavier' }],
  ['Sam said my part of the slides was boring in front of the whole group.', 'person', { 1: 'heavier' }],
  ['My brother borrowed my laptop again without asking and lost my notes.', 'person', { 1: 'same' }],
];
const SAYS = { see: 'I saw the photos on Friday', wide: 'I never asked if she knew', step: 'Ask her after class on Friday', name: 'A bit hurt', ease: 'A short walk outside', tiny: 'Message one person' };
export function fill(svc, coach, thinker) {
  const A = (n, b = {}) => svc.act(coach, n, b), D = (n, b = {}) => svc.act(thinker, n, b), me = () => svc.view(thinker);
  const through = (feels) => { for (let i = 0; i < 8 && !me().open.end; i++) { const o = me().open, v = svc.asking(thinker); D('ask', { n: o.n, text: SAYS[o.stage] || 'Something small', feel: (o.stage === 'wide' && feels[v]) || 'clearer' }); } };
  A('intent', { habit: 'view', set: [0, 1, 4], mark: 1 }); A('pack', { w: 'panic', p: 'breathe' }); A('pack', { w: 'sleep', p: 'list' });
  THINK.forEach(([text, kind, feels], i) => {
    D('draft', { text, kind, clear: 1 + (i % 2) }); through(feels); D('finish', { clear: i === 1 ? 3 : 4, share: i === 0 ? 'step' : 'none', petal: i === 2 }); if (me().checkin) D('checkin', { how: 'helped' });
    if (i === 0) { D('draft', { door: 'panic', clear: 1 }); D('ask', { n: 0, text: '', feel: 'clearer' }); D('stop'); D('finish', { clear: 3 }); D('look', { a: 'helped' }); D('cold', { text: 'That sounds like the right call. I would do it quickly, before things get any worse.' }); }
  });
  D('cold', { text: 'First I would ask a few people why they stopped coming. Then I would try one small change for two weeks before doing anything big.' });
  // One clue already answered, and one waiting for whoever is looking.
  D('clue', { text: 'I have to choose between two internships by Monday and I keep going round.', kind: 'ahead', clear: 2, line: 'Two internships, and I have to choose by Monday' }); A('answer', { i: 0, id: svc.view(coach).clue.id }); D('led'); D('ask', { n: 0, text: SAYS.wide, feel: 'clearer' }); D('ask', { n: 1, text: '', feel: 'dunno' }); D('stop'); D('finish', { clear: 4, share: 'none' }); A('heardback'); // a short visit, so the closing question is still free for the next one
  D('clue', { text: 'My project partner has gone quiet and the deadline is next week, she clearly does not care.', kind: 'person', clear: 2, line: 'My project partner has gone quiet, and it’s due next week' });
}

// ---------- one coach, many people ----------
// habit: what the coach has seen. then: clues already answered [kind, text, which question she picked, how it felt]. now: a clue still waiting.
const PEOPLE = [
  { name: 'Dev', art: 'rabbit', habit: 'view', then: [['person', 'My brother borrowed my laptop again without asking me first.', 0, 'clearer'], ['ahead', 'I have to choose between two internships by Monday morning.', 2, 'same']], now: ['person', 'My project partner has gone quiet and she clearly does not care about it.', 'My project partner has gone quiet, and it’s due next week'] },
  { name: 'Meera', art: 'cat', habit: 'cost', then: [['ahead', 'I want to put all my savings into a food stall this summer.', 0, 'clearer']], now: ['ahead', 'I got an offer in another city and I am going to say yes tonight.', 'A job offer in another city. I have to answer tonight'] },
  { name: 'Kabir', art: 'fox', habit: 'harsh', then: [['self', 'I froze in the viva and I am just not good enough for this.', 0, 'clearer'], ['past', 'I forgot the second half of my talk in front of everyone.', 1, 'clearer']], news: true },
  { name: 'Zoya', art: 'panda', habit: 'facts', then: [['person', 'My manager did not reply so she must be angry with me.', 0, 'clearer'], ['loop', 'I keep thinking the results will be bad and I cannot stop.', 3, 'heavier']], news: true },
  { name: 'Anu', art: 'hedgehog', habit: 'spiral', then: [['loop', 'One small mistake and now I think the whole year is ruined.', 0, 'clearer']], hard: true },
  { name: 'Rohan', art: 'duck', habit: 'test', then: [['ahead', 'I will either quit the team completely or do everything myself.', 0, 'clearer'], ['ahead', 'I want to rebuild the whole app before showing it to anyone.', 1, 'clearer']] },
  { name: 'Leela', art: 'cat', tint: 1, habit: 'stuck', then: [], reach: true },
  { name: 'Farhan', art: 'fox', tint: 1, habit: 'options', then: [] },
];
export function crowd(svc) {
  return PEOPLE.map((x) => {
    const p = svc.newPair('Asha', x.name), thinker = svc.act(p.thinker, 'claim', { adult: true }).key, A = (n, b = {}) => svc.act(p.coach, n, b), D = (n, b = {}) => svc.act(thinker, n, b), me = () => svc.view(thinker);
    const end = (b = {}) => { while (!me().open.end) D('ask', { n: me().open.n, text: 'Something small tomorrow', feel: 'clearer' }); D('finish', { clear: 4, share: 'none', ...b }); if (me().checkin) D('checkin', { how: 'helped' }); };
    A('intent', { habit: x.habit, set: [0, 1, 2], mark: 0 }); A('pack', { w: 'panic', p: 'breathe' });
    x.then.forEach(([kind, text, i, feel], n) => { D('clue', { kind, text, clear: 2 }); A('answer', { i, id: svc.view(p.coach).clue.id }); D('led'); D('ask', { n: 0, text: 'I had not thought of that', feel }); end(); if (!(x.news && n === x.then.length - 1)) A('heardback'); });
    if (x.hard) { D('draft', { door: 'panic', clear: 1 }); D('ask', { n: 0, text: '', feel: 'clearer' }); D('stop'); D('finish', { clear: 3 }); }
    if (x.reach) { D('draft', { door: 'okay', clear: 3 }); D('stop'); D('finish', { clear: 3, reach: true }); }
    if (x.now) D('clue', { kind: x.now[0], text: x.now[1], line: x.now[2], clear: 2 });
    return { coach: p.coach, thinker, name: x.name, art: x.art, tint: x.tint || 0 };
  });
}
