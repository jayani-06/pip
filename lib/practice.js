// Practice for the coach: made-up friends, three questions each, a guess for each, and the answer straight away.
// We decide how they react, so this teaches our idea of good coaching. Someone trained in counselling should check it.
export const PRACTICE = [
  { id: 'tara1', kind: 'duck', name: 'Tara', land: 5, says: 'Riya did nothing for our project. She is so selfish. I’m telling the professor.', qs: [
    ['What don’t you know about their side, and what could you ask them?', 'clearer', 'She was sure about Riya, but she had never asked her. This gives her something to find out.'],
    ['What might make their reaction reasonable?', 'heavier', 'She’s still angry. Being asked to defend Riya feels like you’ve taken Riya’s side.'],
    ['What is the smallest version of this you could learn from?', 'same', 'It’s a good question for a plan. Tara is stuck on a person.']] },
  { id: 'neel1', kind: 'fox', name: 'Neel', land: 4, says: 'Sam missed the deadline again. I’ll finish it myself this weekend. That’s how it gets done.', qs: [
    ['How did you come to know this?', 'same', 'He watched it happen. There’s no guess here to check.'],
    ['If that choice vanished tomorrow, what would you do instead?', 'clearer', 'It takes his favourite answer off the table, so he has to find a second one.'],
    ['What does being wrong cost, and who pays for it?', 'heavier', 'He’s already giving up his weekend. It sounds like blame.']] },
  { id: 'ishaan1', kind: 'rabbit', name: 'Ishaan', land: 1, says: 'I failed the mock test. I’m just not smart enough. Everyone else will pass.', qs: [
    ['What evidence would prove this wrong?', 'heavier', 'He’s just been tested, and this feels like another test.'],
    ['Split this in two: what you have seen, and what you have concluded.', 'clearer', 'He saw one low mark. “Not smart enough” is something he added.'],
    ['When have you got through something like this before? What did you do?', 'same', 'He can’t think of a time today. On a calmer day it might work.']] },
  { id: 'tara2', kind: 'duck', name: 'Tara', land: 3, says: 'We finally talked. Riya’s mother is in hospital. Now I feel awful about what I said.', qs: [
    ['What are two reasons you might be wrong about this?', 'heavier', 'She already feels wrong. This adds to it.'],
    ['Which part of this was never up to you?', 'same', 'It’s true, but she knows it. She isn’t wondering whose fault it was.'],
    ['If a friend wrote this to you, what would you say back?', 'clearer', 'She’s kinder to other people than to herself. This lets her borrow that.']] },
  { id: 'ishaan2', kind: 'rabbit', name: 'Ishaan', land: 6, says: 'I studied all week and got 52. Everyone says well done, but it’s still a bad mark.', qs: [
    ['What would a fair person say you did well here?', 'clearer', 'He can’t praise himself, but he can describe what a fair person would see.'],
    ['Ten years from now, how would you feel about this? What will have faded?', 'heavier', 'It makes a hard week’s work sound small.'],
    ['If this turns out badly, what is hard to undo and what is easy?', 'same', 'There’s nothing to decide here, so there’s nothing to undo.']] },
  { id: 'neel2', kind: 'fox', name: 'Neel', land: 0, says: 'I let Sam choose how to fix it. It’s slower than doing it myself, and I keep checking on him.', qs: [
    ['What is one part of this that is already working?', 'clearer', 'He only sees what’s slow. Sam choosing for himself is new, and it’s his doing.'],
    ['Argue the other side for a moment. What is their strongest point?', 'same', 'He already agrees with Sam. Waiting is the hard part.'],
    ['What in you might get in the way, and what will you do when it shows up?', 'clearer', 'He knows the answer: the urge to check. Naming it gives him something to do with it.']] },
];
