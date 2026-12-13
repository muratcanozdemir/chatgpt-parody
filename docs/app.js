(function () {
  'use strict';
  const { MODELS, THINKING, COMEBACKS, reply, invoice, pick } = window.Engine;
  const $ = (id) => document.getElementById(id);

  const chat = $('chat');
  const form = $('composer');
  const input = $('input');
  const send = $('send');
  const model = $('model');
  const spice = $('spice');

  const SPICE = ['', '🌶️ Mild', '🌶️🌶️ Medium', '🌶️🌶️🌶️ HR Incident'];
  const FREE_MESSAGES = 6;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const total = { dollars: 0, water: 0, tokens: 0, messages: 0 };
  let busy = false;
  let skip = false;
  let upsold = false;
  let generation = 0; // bumped by "New chat" so a reply in flight is dropped

  for (const [key, m] of Object.entries(MODELS)) model.add(new Option(`${m.avatar} ${m.name}`, key));

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text; // textContent only: user input never becomes HTML
    return node;
  }

  function bubble(role, who, text) {
    const wrap = el('article', `msg ${role}`);
    wrap.append(el('div', 'who', who), el('div', 'body', text));
    chat.append(wrap);
    chat.scrollTop = chat.scrollHeight;
    return wrap;
  }

  async function type(body, text) {
    skip = false;
    const chars = Array.from(text);
    for (let i = 1; i <= chars.length && !skip && !reducedMotion; i++) {
      body.textContent = chars.slice(0, i).join('');
      chat.scrollTop = chat.scrollHeight;
      await sleep(8 + Math.random() * 20);
    }
    body.textContent = text;
    chat.scrollTop = chat.scrollHeight;
  }

  function actions(wrap, prompt, getText) {
    const bar = el('div', 'actions');
    const button = (label, title, fn) => {
      const b = el('button', 'ghost', label);
      b.type = 'button';
      b.title = title;
      b.setAttribute('aria-label', title);
      b.onclick = () => fn(b);
      bar.append(b);
    };
    button('👍', 'Good answer', (b) => { b.textContent = '👍 Added to our pitch deck'; b.disabled = true; });
    button('👎', 'Bad answer', (b) => { b.disabled = true; bubble('bot', 'Management', pick(COMEBACKS, Math.random)); });
    button('🔁', 'Regenerate', () => respond(prompt));
    button('📋', 'Copy roast', async (b) => {
      try {
        await navigator.clipboard.writeText(`Me: ${prompt}\nBot: ${getText()}`);
        b.textContent = '📋 Copied';
      } catch {
        b.textContent = '📋 Clipboard said no';
      }
    });
    wrap.append(bar);
  }

  function setBusy(value) {
    busy = value;
    send.textContent = value ? 'Skip' : 'Send';
  }

  async function respond(prompt) {
    if (busy) return;
    setBusy(true);
    const run = generation;
    const persona = MODELS[model.value];
    const level = Number(spice.value);
    const wrap = bubble('bot', `${persona.avatar} ${persona.name}`, `${pick(THINKING, Math.random)}…`);
    const body = wrap.querySelector('.body');
    body.classList.add('thinking');

    await sleep(400 + Math.random() * 700);
    if (run !== generation) return;
    body.classList.remove('thinking');

    const answer = reply(prompt, { model: model.value, spice: level });
    if (answer.serious) {
      wrap.querySelector('.who').textContent = 'Seriously';
      body.textContent = answer.text;
    } else {
      await type(body, answer.text);
      if (run !== generation) return;
      actions(wrap, prompt, () => answer.text);
      bill(prompt, answer.text, level);
    }
    setBusy(false);
  }

  function bill(prompt, answer, level) {
    const cost = invoice(prompt, answer, level);
    total.tokens += cost.tokens;
    total.dollars += cost.dollars;
    total.water += cost.water;
    total.messages += 1;
    $('tokens').textContent = total.tokens.toLocaleString('en-US');
    $('dollars').textContent = total.dollars.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
    $('water').textContent = `${(total.water / 1000).toFixed(2)} L`;
    if (!upsold && total.messages >= FREE_MESSAGES) {
      upsold = true;
      $('upsell').showModal();
    }
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (busy) { skip = true; return; }
    const text = input.value.trim();
    if (!text) return;
    input.value = '';
    bubble('user', 'You (unpaid)', text);
    respond(text);
  });

  input.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || e.shiftKey || e.isComposing) return;
    e.preventDefault();
    if (!busy) form.requestSubmit(); // Enter never skips by accident
  });

  spice.addEventListener('input', () => {
    $('spice-label').textContent = SPICE[spice.value];
    document.body.dataset.spice = spice.value;
  });

  model.addEventListener('change', () => { $('tagline').textContent = MODELS[model.value].tagline; });

  function reset() {
    generation += 1;
    setBusy(false);
    chat.replaceChildren();
    bubble('bot', 'Onboarding', 'Welcome to ChatGPTease, the enterprise-grade assistant that reads your message and judges it. No API key, no server, no help whatsoever.');
    const chips = el('div', 'chips');
    for (const s of ['I am a 10x developer', 'Why is my code broken?', 'I need a raise', 'Will AI take my job?']) {
      const chip = el('button', 'chip', s);
      chip.type = 'button';
      chip.onclick = () => { if (!busy) { input.value = s; form.requestSubmit(); } };
      chips.append(chip);
    }
    chat.append(chips);
  }

  $('clear').addEventListener('click', reset);
  model.dispatchEvent(new Event('change'));
  spice.dispatchEvent(new Event('input'));
  reset();
})();
