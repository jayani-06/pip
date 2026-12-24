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
    if (i === 0) { D('draft', { door: 'panic', clear: 1 }); D('ask', { n: 0, text: '', feel: 'clearer' }); D('stop'); D('finish', { clear: 3 }); D('look', { a: 'helped' }); D('cold', { text: 'Cutting every price sounds right. I would do it quickly before more people leave.' }); }
  });
  D('cold', { text: 'First I would ask a few people why they stopped coming. Then I would try one small change for two weeks before doing anything big.' });
  // One clue already answered, and one waiting for whoever is looking.
  D('clue', { text: 'I have to choose between two internships by Monday and I keep going round.', kind: 'ahead', clear: 2, line: 'Two internships, and I have to choose by Monday' }); A('answer', { i: 0, id: svc.view(coach).clue.id }); D('led'); through({}); D('finish', { clear: 4, share: 'none' }); if (me().checkin) D('checkin', { how: 'helped' }); A('heardback');
  D('clue', { text: 'My project partner has gone quiet and the deadline is next week, she clearly does not care.', kind: 'person', clear: 2, line: 'My project partner has gone quiet, and it’s due next week' });
}
