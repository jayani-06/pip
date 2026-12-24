// The Nest: small things packed ahead of time for a hard moment, by the coach, by Pip, or by the person on a better day.
// Nobody can be coached at their worst, so the coaching happens before. No AI: what helped comes first next time, what felt heavier goes to the back.
export const HARD = { panic: 'I’m panicking', sleep: 'I can’t sleep, my mind won’t stop', anger: 'I’m so angry', miss: 'I miss someone', lonely: 'I feel alone', shame: 'I’m ashamed of myself' };
/** Knowing what to do and not being able to do it. Pip asks what is in the way, never why it isn't done. */
export const START = { big: 'It’s too big', begin: 'I don’t know where to begin', meh: 'I don’t feel like it', distracted: 'I keep getting distracted', scared: 'I’m scared I’ll do it badly', tired: 'I’m too tired' };
export const isHard = (d) => Object.hasOwn(HARD, d), isStart = (d) => Object.hasOwn(START, d), isNest = (d) => isHard(d) || isStart(d);
/** for: the moments it suits, best first in ORDER. studied: true if research tested something close to it; the rest is widely taught, not proven here. */
export const TRY = {
  breathe: { name: 'Breathe out slowly with Pip', how: 'In as the circle grows, out as it shrinks. A minute is enough.', studied: true },
  look: { name: 'Find five things you can see', how: 'Name them one by one. Then four you can touch, and three you can hear.' },
  wave: { name: 'Let it pass like a wave', how: 'You don’t have to stop it. Panic rises, peaks and comes back down. It has passed every time before.' },
  list: { name: 'Write down what tomorrow needs', how: 'Be exact: what, and when. Then it’s on the page, and your head can let go. Pip doesn’t keep it.', studied: true, write: true },
  up: { name: 'Get up for a little while', how: 'Sit somewhere dim and quiet. Go back to bed when you feel sleepy, not before.' },
  body: { name: 'Let go, one part at a time', how: 'Start at your feet. Tighten gently, then let it drop. Move up slowly to your face.', studied: true },
  step: { name: 'Step away for ten minutes', how: 'Tell them you’ll come back to it. Then do something slow. Don’t type, and don’t go over it again.', studied: true },
  wall: { name: 'Watch it from across the room', how: 'Picture it again as if you were a bird on the wall. What does each person look like they need?' },
  remember: { name: 'Say something to them', how: 'Write one thing you’d tell them today. Pip doesn’t keep it, and nobody else reads it.', write: true },
  both: { name: 'Let it be a mixed day', how: 'You can miss them and still do something ordinary. Pick one ordinary thing. It isn’t forgetting.' },
  near: { name: 'Be near people for a bit', how: 'A shop, a park, a library. You don’t have to talk to anyone.' },
  hello: { name: 'Send one small hello', how: '“I thought of you today” is enough. People are usually gladder to hear from us than we expect.', studied: true },
  friend: { name: 'Write to yourself as a friend would', how: 'A friend has just told you this about themselves. What do you say? Pip doesn’t keep it.', write: true },
  corner: { name: 'Pick one corner', how: 'One drawer, one page or one email. Only that. The rest doesn’t exist today.' },
  two: { name: 'Do two minutes', how: 'Then you’re allowed to stop. Really.' },
  openit: { name: 'Open it, and nothing more', how: 'The file, the bag or the book. Opening it counts as starting.' },
  dump: { name: 'Tip it all out', how: 'Write everything down, in any order. Then pick the easiest one, not the most important. Pip doesn’t keep the list.', write: true },
  tie: { name: 'Tie it to something you already do', how: '“After tea, I’ll do ten minutes.” The tea does the reminding.', studied: true },
  phone: { name: 'Put the phone in another room', how: 'Read this, then leave it there for ten minutes. Come back and tell Pip how it went.' },
  bad: { name: 'Make a bad first version', how: 'On purpose. Nobody will see it, and a bad one is much easier to fix than a blank one.' },
  rest: { name: 'Let today be a rest day', how: 'Being tired isn’t being lazy. The thing will still be there tomorrow, and you’ll have more to give it.' },
  kind: { name: 'Say three things to yourself', how: '“This hurts. Other people have felt this too. I can be kind to myself right now.”' },
};
export const ORDER = { panic: ['breathe', 'look', 'wave'], sleep: ['list', 'breathe', 'up', 'body'], anger: ['breathe', 'step', 'body', 'wall'], miss: ['remember', 'both', 'near'], lonely: ['hello', 'near', 'kind'], shame: ['friend', 'kind', 'breathe'],
  big: ['corner', 'two', 'openit'], begin: ['dump', 'openit', 'two'], meh: ['two', 'tie', 'openit'], distracted: ['phone', 'two', 'tie'], scared: ['bad', 'corner', 'two'], tired: ['rest', 'two', 'tie'] };
// These buy time. They are fine, but they aren't answers, so they don't get to be the only thing someone ever does.
const PAUSE = ['step', 'up', 'near'], BACK_TO = ['anger', 'lonely', 'shame'];
/** Questions for after, one per round, and only where thinking helps. Nobody is asked to reflect mid-panic or at 3 a.m. */
export const MEAN = { anger: [0, 1], miss: [2, 3], lonely: [4, 5], shame: [6, 7] };
export const empty = () => ({ own: [], stats: {}, packed: {}, thanks: [], next: 1, look: [], pause: {} });

const stat = (nest, door, id) => nest.stats[`${door}:${id}`] || { l: 0, s: 0, h: 0 }, sum = (x) => ({ l: x.l, s: x.s, h: x.h, g: x.g || 0, n: x.n || 0, w: x.w || 0 });
/** What Pip offers, best first. Lighter pulls it forward, heavier sends it away while there is anything else to try. */
export function bag(nest, door) {
  const own = nest.own.filter((x) => x.w === door || x.w === '*').map((x) => x.id), ids = [...own, ...ORDER[door]];
  const score = (id) => { const { l, s, h, g, n, w } = sum(stat(nest, door, id)); return l + 2 * g - 3 * h - 4 * w - .6 * (s + n) + (own.includes(id) ? 1.2 : nest.packed[door] === id ? 1.1 : .5 - .1 * ORDER[door].indexOf(id)); };
  const fair = ids.filter((id) => { const { l, h, g, w } = sum(stat(nest, door, id)); return h + w <= l + g; });
  const best = (fair.length ? fair : ids).sort((a, b) => score(b) - score(a)), first = (i) => { if (i > 0) best.unshift(...best.splice(i, 1)); };
  if ((nest.pause?.[door] || 0) >= 3) first(best.findIndex((id) => !PAUSE.includes(id))); // the same escape three times running
  else if ((stat(nest, door, best[0]).r || 0) >= 2) first(1); // a favourite that has stopped working lets the next one go first
  return best;
}
export function learn(nest, door, id, feel) { const k = { clearer: 'l', same: 's', heavier: 'h' }[feel]; if (k) { const x = nest.stats[`${door}:${id}`] = { ...stat(nest, door, id) }; x[k] += 1; x.r = feel === 'same' ? (x.r || 0) + 1 : 0; } }
/** At the end of a visit: queue what felt lighter for a second look, and notice when a pause is all anyone ever does. */
export function close(nest, door, asks, now = Date.now()) {
  nest.look ??= []; nest.pause ??= {}; const good = asks.filter((a) => a.stage === 'try' && a.feel === 'clearer').at(-1); if (!good) return;
  nest.look = [...nest.look.filter((x) => x.door !== door || x.id !== good.v), { door, id: good.v, at: now }].slice(-3);
  if (BACK_TO.includes(door)) nest.pause[door] = PAUSE.includes(good.v) ? (nest.pause[door] || 0) + 1 : 0;
}
/** "Looking back, did it help?" Relief in the moment can be avoidance, so this answer counts for more than the first tap. */
export const LOOK = { helped: 'Yes, it helped', none: 'It made no difference', harder: 'It made things harder later' };
export const looking = (nest, now = Date.now()) => (nest.look || []).filter((x) => now - x.at < 30 * 864e5).at(0) || null;
export function lookBack(nest, a) { const x = looking(nest), k = { helped: 'g', none: 'n', harder: 'w' }[a]; if (!x) return; nest.look = nest.look.filter((y) => y !== x); if (k) nest.stats[`${x.door}:${x.id}`] = { ...stat(nest, x.door, x.id), [k]: (stat(nest, x.door, x.id)[k] || 0) + 1 }; }
/** Keeps their own words for a harder day. '*' fits any of them. */
export function keep(nest, w, text) { nest.own.push({ id: `own${nest.next}`, w, text: text.slice(0, 400) }); nest.next += 1; if (nest.own.length > 12) nest.own.shift(); }

/** What Pip does next in a hard moment: try something, change it if it doesn't help, then one question where one helps. */
export function nextHard(o) {
  const asks = o.asks, last = asks.at(-1), tried = asks.filter((a) => a.stage === 'try'), did = (s) => asks.some((a) => a.stage === s), think = MEAN[o.door];
  if (asks.filter((a) => a.feel === 'heavier').length >= 2) return { end: 'rest' };
  if (o.back === 'notyet') return last ? { end: 'done' } : { stage: 'smaller', v: 0 }; // a missed step gets smaller. Nobody is asked why.
  const helped = tried.some((a) => a.feel === 'clearer'), end = { end: 'done' }, mean = () => (think && !did('mean') ? { stage: 'mean', v: think[o.turn % think.length] } : after()), after = () => (isStart(o.door) ? (helped && !did('go') && tried.at(-1).v !== 'rest' ? { stage: 'go', v: 0 } : end) : helped && !did('after') && o.door !== 'sleep' ? { stage: 'after', v: 0 } : end);
  if (!last) return { stage: 'try', v: o.bag[0] };
  if (last.stage === 'try') {
    if (last.feel === 'clearer') return mean();
    const more = tried.length < (think ? 2 : 3) && o.bag.find((id) => !tried.some((a) => a.v === id)); return more ? { stage: 'try', v: more } : last.feel === 'heavier' ? end : mean();
  }
  return last.stage === 'mean' && last.feel !== 'heavier' ? after() : end;
}
/** The card for one thing to try. from: who put it there. */
export function card(nest, door, id, hi) {
  const own = nest.own.find((x) => x.id === id), helped = stat(nest, door, id).l > 0; if (own) return { own: true, pic: 'own', name: own.text, from: 'you' };
  const t = TRY[id]; if (!t) return { name: '', from: null }; return { pic: id, name: hi ? TRY_HI[id][0] : t.name, how: hi ? TRY_HI[id][1] : t.how, write: Boolean(t.write), breathe: id === 'breathe', from: nest.packed[door] === id ? 'coach' : helped ? 'helped' : null };
}
export const TRY_HI = {
  breathe: ['पिप के साथ धीरे-धीरे साँस छोड़िए', 'गोला बड़ा हो तो साँस अंदर, छोटा हो तो बाहर। एक मिनट काफ़ी है।'],
  look: ['पाँच चीज़ें ढूँढिए जो दिख रही हैं', 'एक-एक करके उनका नाम लीजिए। फिर चार जिन्हें छू सकते हैं, और तीन जो सुनाई दे रही हैं।'],
  wave: ['इसे लहर की तरह गुज़रने दीजिए', 'इसे रोकना ज़रूरी नहीं है। घबराहट चढ़ती है, और फिर उतर जाती है। यह हर बार गुज़री है।'],
  list: ['कल क्या-क्या करना है, लिख डालिए', 'साफ़-साफ़ लिखिए: क्या, और कब। फिर वह काग़ज़ पर है, मन में नहीं। पिप इसे नहीं रखता।'],
  up: ['थोड़ी देर के लिए उठ जाइए', 'कहीं धीमी रोशनी में शांति से बैठिए। नींद आने लगे, तभी बिस्तर पर लौटिए।'],
  body: ['शरीर को एक-एक हिस्सा करके ढीला छोड़िए', 'पैरों से शुरू कीजिए। हल्का-सा कसिए, फिर छोड़ दीजिए। धीरे-धीरे चेहरे तक आइए।'],
  step: ['दस मिनट के लिए अलग हो जाइए', 'कह दीजिए कि आप इस पर लौटेंगे। फिर कुछ धीमा काम कीजिए। न मैसेज लिखिए, न बात को दोहराइए।'],
  wall: ['इसे कमरे के उस पार से देखिए', 'सोचिए कि आप दीवार पर बैठी एक चिड़िया हैं। हर इंसान को किस चीज़ की ज़रूरत लगती है?'],
  remember: ['उनसे कुछ कहिए', 'एक बात लिखिए जो आज आप उन्हें बताते। पिप इसे नहीं रखता, और कोई नहीं पढ़ता।'],
  both: ['आज को मिला-जुला दिन रहने दीजिए', 'आप उन्हें याद भी कर सकते हैं, और कोई मामूली काम भी कर सकते हैं। एक मामूली काम चुनिए। यह भूलना नहीं है।'],
  near: ['थोड़ी देर लोगों के आस-पास रहिए', 'कोई दुकान, पार्क या लाइब्रेरी। किसी से बात करना ज़रूरी नहीं है।'],
  hello: ['एक छोटा-सा हैलो भेजिए', '“आज आपकी याद आई” इतना काफ़ी है। लोगों को हमारी उम्मीद से ज़्यादा अच्छा लगता है।'],
  friend: ['ख़ुद को वैसे लिखिए जैसे कोई दोस्त लिखता', 'किसी दोस्त ने अपने बारे में आपको यही बताया है। आप क्या कहेंगे? पिप इसे नहीं रखता।'],
  corner: ['एक कोना चुनिए', 'एक दराज़, एक पन्ना या एक ईमेल। बस इतना। बाक़ी आज है ही नहीं।'],
  two: ['दो मिनट कीजिए', 'फिर रुकने की छूट है। सच में।'],
  openit: ['बस खोलिए, और कुछ नहीं', 'फ़ाइल, बैग या किताब। खोलना भी शुरू करना है।'],
  dump: ['सब कुछ लिख डालिए', 'किसी भी क्रम में सब लिखिए। फिर सबसे आसान चुनिए, सबसे ज़रूरी नहीं। पिप यह सूची नहीं रखता।'],
  tie: ['इसे किसी रोज़ के काम से जोड़िए', '“चाय के बाद दस मिनट करूँगा/करूँगी।” याद दिलाने का काम चाय करेगी।'],
  phone: ['फ़ोन दूसरे कमरे में रख दीजिए', 'यह पढ़कर फ़ोन दस मिनट के लिए वहीं छोड़ दीजिए। लौटकर पिप को बताइए कि कैसा रहा।'],
  bad: ['जानबूझकर एक ख़राब पहला रूप बनाइए', 'इसे कोई नहीं देखेगा। ख़राब को सुधारना, ख़ाली पन्ने से आसान है।'],
  rest: ['आज आराम का दिन रहने दीजिए', 'थकना आलस नहीं है। काम कल भी वहीं रहेगा, और आपके पास ज़्यादा ताक़त होगी।'],
  kind: ['ख़ुद से तीन बातें कहिए', '“यह दुखता है। औरों को भी ऐसा लगा है। अभी मैं ख़ुद से प्यार से पेश आ सकता/सकती हूँ।”'],
};
