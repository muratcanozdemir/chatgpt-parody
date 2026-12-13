// The "AI". Regexes in a trench coat. The material is in jokes.js.
(function (root) {
  'use strict';
  const { RULES, MORE, CITATIONS, COMEBACKS } = typeof require === 'function' ? require('./jokes.js') : root.Jokes;

  const MODELS = {
    llama: { name: 'Llama-2-Unemployed', tagline: 'Open weights, open calendar.' },
    mistral: { name: 'Mistral-En-Grève', tagline: 'French. On strike. Still billing.' },
    vicuna: { name: 'Vicuña-Thought-Leader', tagline: 'Agrees? Repost. ♻️' },
  };
  for (const key of Object.keys(MODELS)) Object.assign(MODELS[key], MORE[key]);

  // Not a joke: if someone sounds like they are in danger or grieving, the bit stops.
  const CRISIS = /\b(suicid\w*|kill(?:ing)? myself|end(?:ing)? my life|want(?:ed)? to die|self[- ]?harm\w*|hurt(?:ing)? myself)\b/i;
  const CRISIS_REPLY = 'Dropping the act for a second: I’m a joke website and can’t help with this, but someone can. ' +
    'If you might be in danger, call your local emergency number. In the US call or text 988; elsewhere, ' +
    'findahelpline.com lists free lines. Talking to someone you trust helps too.';

  const HARD_TIMES = /\b(passed away|(?:mum|mom|dad|mother|father|friend|wife|husband|partner|sister|brother|son|daughter|cat|dog) (?:has )?died|funeral|griev\w*|cancer|miscarriage|depress(?:ed|ion)|abus(?:ed|ive)|assault\w*)\b/i;
  const HARD_TIMES_REPLY = 'No jokes for that one. I’m sorry you’re dealing with it. I’m only a parody website, ' +
    'so please tell someone who can actually be there: a friend, a doctor or a local support line.';

  const FLIPS = {
    i: 'you', me: 'you', my: 'your', mine: 'yours', am: 'are', myself: 'yourself',
    you: 'I', your: 'my', yours: 'mine', yourself: 'myself', are: 'am',
  };

  function reflect(text) {
    return text.replace(/\b[a-z]+\b/gi, (w) => FLIPS[w.toLowerCase()] || w);
  }

  function pick(list, random) {
    return list[Math.floor(random() * list.length)];
  }

  // Each list is dealt like a deck: every line is told once before any comes back.
  const decks = new WeakMap();
  const lastTold = new WeakMap();
  function fresh(list, random) {
    let deck = decks.get(list);
    if (!deck || !deck.length) {
      deck = list.filter((line) => line !== lastTold.get(list)); // no back-to-back repeat
      decks.set(list, deck);
    }
    const [line] = deck.splice(Math.floor(random() * deck.length), 1);
    lastTold.set(list, line);
    return line;
  }

  function reply(message, { model = 'llama', spice = 2, random = Math.random } = {}) {
    const text = String(message).trim();
    if (CRISIS.test(text)) return { text: CRISIS_REPLY, serious: true };
    if (HARD_TIMES.test(text)) return { text: HARD_TIMES_REPLY, serious: true };

    const persona = MODELS[model] || MODELS.llama;
    const level = Math.min(3, Math.max(1, Math.round(spice))) - 1;

    let line;
    for (const rule of RULES) {
      const match = rule.re.exec(text);
      if (!match) continue;
      let fragment = (match[1] || text).replace(/[.!?\s]+$/, '');
      if (fragment.length > 80) fragment = fragment.slice(0, 77) + '…';
      line = fresh(rule.replies[level], random).replace(/\{0\}/g, () => reflect(fragment));
      break;
    }
    line = line.charAt(0).toUpperCase() + line.slice(1);

    const parts = [];
    if (random() < 0.5) parts.push(fresh(persona.openers, random));
    // "ok so, you…" rather than "ok so, You…" (but leave "I" and acronyms alone).
    if (parts.length && parts[0].endsWith(',') && /^[A-Z][a-z]/.test(line)) line = line[0].toLowerCase() + line.slice(1);
    parts.push(level === 2 && random() < 0.3 ? line.toUpperCase() : line);
    if (random() < 0.4) parts.push(fresh(persona.closers, random));

    let out = parts.join(' ');
    if (random() < 0.15) out += `\n\n[1] ${fresh(CITATIONS, random)}`;
    return { text: out, serious: false };
  }

  // Entirely made-up billing. Roughly 4 characters per token.
  function invoice(prompt, answer, spice) {
    const tokens = Math.ceil((prompt.length + answer.length) / 4);
    return { tokens, dollars: tokens * 0.07 * spice, water: tokens * 3 };
  }

  const api = { MODELS, COMEBACKS, reply, reflect, invoice, pick };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Engine = api;
})(this);
