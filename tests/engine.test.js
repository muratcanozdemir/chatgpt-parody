const test = require('node:test');
const assert = require('node:assert');
const { MODELS, reply, reflect, invoice } = require('../docs/engine.js');
const { RULES, MORE, CITATIONS, COMEBACKS } = require('../docs/jokes.js');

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

test('every sample message lands on its own rule', () => {
  for (const rule of RULES) {
    assert.strictEqual(RULES.find((r) => r.re.test(rule.sample)), rule, rule.sample);
  }
});

test('no joke is told twice in the material', () => {
  const lines = [...RULES.flatMap((r) => r.replies.flat()), ...CITATIONS, ...COMEBACKS,
    ...Object.values(MORE).flatMap((m) => [...m.openers, ...m.closers])];
  assert.deepStrictEqual(lines.filter((line, i) => lines.indexOf(line) !== i), []);
});

test('a topic tells every line once before repeating, and never twice in a row', () => {
  delete require.cache[require.resolve('../docs/engine.js')];
  delete require.cache[require.resolve('../docs/jokes.js')];
  const { reply } = require('../docs/engine.js');
  const lines = RULES.at(-1).replies[0].length;
  const told = Array.from({ length: lines * 3 }, () => reply('zebra', { spice: 1, random: () => 0.9999 }).text);
  const jokes = told.map((t) => t.replace(/zebra/gi, '{0}'));
  assert.strictEqual(new Set(jokes.slice(0, lines)).size, lines);
  jokes.slice(1).forEach((joke, i) => assert.notStrictEqual(joke, jokes[i]));
});

test('grief and illness get no jokes', () => {
  for (const input of ['my dad died', 'I have cancer', 'I am so depressed']) {
    assert.ok(reply(input, { spice: 3 }).serious, input);
  }
  assert.ok(!reply('my build died', { spice: 3 }).serious);
});
