const test = require('node:test');
const assert = require('node:assert');
const { MODELS, reply, reflect, invoice } = require('../docs/engine.js');

test('every model and spice level answers every kind of input', () => {
  const inputs = ['hi', 'I am tired', 'I want pizza', 'I feel odd', 'my code', 'AI', 'money', 'meeting', 'thanks', 'why?', 'potato', '!!!'];
  for (const model of Object.keys(MODELS)) {
    for (const spice of [1, 2, 3]) {
      for (const input of inputs) {
        for (const value of [0, 0.5, 0.999]) {
          const { text } = reply(input, { model, spice, random: () => value });
          assert.ok(text.length > 0);
          assert.doesNotMatch(text, /\{0\}|undefined/);
        }
      }
    }
  }
});

test('pronouns get flipped', () => {
  assert.strictEqual(reflect('my own boss and I love you'), 'your own boss and you love I');
});

test('user text is inserted literally', () => {
  const { text } = reply("I am $& $' {0}", { spice: 1, random: () => 0 });
  assert.match(text, /\$& \$' \{0\}/i);
});

test('crisis messages drop the act at any spice level', () => {
  for (const input of ['I want to die', 'thinking about suicide', 'i have been hurting myself']) {
    const answer = reply(input, { spice: 3 });
    assert.ok(answer.serious, input);
    assert.match(answer.text, /988/);
  }
  assert.ok(!reply('this bug is killing me', { spice: 3 }).serious);
});

test('invoice scales with spice', () => {
  assert.ok(invoice('abcd', 'efgh', 3).dollars > invoice('abcd', 'efgh', 1).dollars);
});
