(function () {
  'use strict';
  const { MODELS, COMEBACKS, reply, invoice, pick } = window.Engine;
  const $ = (id) => document.getElementById(id);

  const input = $('input');
  const send = $('send');
  const action = $('action');
  const scroll = $('scroll');
  const sidebar = $('sidebar');

  const FREE_MESSAGES = 6;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const total = { dollars: 0, water: 0, tokens: 0, messages: 0 };
  const chats = []; // this tab only; a reload forgets, like the model does
  let current = null; // null is the "New chat" screen
  let model = Object.keys(MODELS)[0];
  let busy = null; // the chat being answered
  let stopped = false;
  let upsold = false;

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text; // textContent only: user input never becomes HTML
    return node;
  }

  function icon(name) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    use.setAttribute('href', `#i-${name}`);
    svg.append(use);
    return svg;
  }

  function follow() {
    // Keep up with new text unless the reader has scrolled away.
    if (scroll.scrollHeight - scroll.scrollTop - scroll.clientHeight < 80) scroll.scrollTop = scroll.scrollHeight;
  }

  function row(chat, role, text) {
    const wrap = el('article', `row ${role}`);
    const turn = el('div', 'turn');
    const avatar = el('div', 'avatar');
    avatar.title = role === 'bot' ? MODELS[chat.model].name : 'You';
    avatar.append(icon(role === 'bot' ? 'chili' : 'user'));
    const body = el('div', 'text', text);
    turn.append(avatar, body, el('div', 'tools'));
    wrap.append(turn);
    chat.thread.append(wrap);
    scroll.scrollTop = scroll.scrollHeight;
    return wrap;
  }

  function tools(chat, wrap, prompt) {
    const text = () => wrap.querySelector('.text').textContent;
    const button = (name, label, fn) => {
      const b = el('button');
      b.type = 'button';
      b.title = label;
      b.setAttribute('aria-label', label);
      b.append(icon(name));
      b.onclick = () => fn(b);
      wrap.querySelector('.tools').append(b);
    };
    button('copy', 'Copy', async (b) => {
      try {
        await navigator.clipboard.writeText(`Me: ${prompt}\nChatGPTease: ${text()}`);
        b.replaceChildren(icon('check'));
      } catch {
        b.title = 'Clipboard said no';
      }
    });
    button('up', 'Good answer', (b) => { b.disabled = true; });
    button('down', 'Bad answer', (b) => {
      b.disabled = true;
      row(chat, 'bot', pick(COMEBACKS, Math.random));
    });
  }

  // The button floating above the composer: "Stop generating" or "Regenerate response".
  function render() {
    const home = current === null;
    $('home').hidden = !home;
    for (const chat of chats) {
      chat.thread.hidden = chat !== current;
      if (chat === current) chat.link.setAttribute('aria-current', 'page');
      else chat.link.removeAttribute('aria-current');
    }
    $('title').textContent = home ? 'New chat' : current.title;
    const mode = busy && busy === current ? 'stop' : !busy && current ? 'redo' : null;
    action.hidden = !mode;
    if (mode) action.replaceChildren(icon(mode), mode === 'stop' ? 'Stop generating' : 'Regenerate response');
    send.disabled = !!busy || !input.value.trim();
  }

  function open(chat) {
    current = chat;
    sidebar.classList.remove('open');
    $('menu').setAttribute('aria-expanded', 'false');
    render();
    scroll.scrollTop = chat ? scroll.scrollHeight : 0;
  }

  function create(first) {
    const chat = { model, title: first.slice(0, 40), prompt: '', thread: el('div'), link: el('button') };
    chat.thread.append(el('div', 'model-label', `Model: ${MODELS[model].name}`));
    $('threads').append(chat.thread);
    chat.link.type = 'button';
    chat.link.append(icon('chat'), el('span', '', chat.title));
    chat.link.onclick = () => open(chat);
    const item = el('li');
    item.append(chat.link);
    $('history').prepend(item);
    chats.push(chat);
    return chat;
  }

  async function respond(chat) {
    busy = chat;
    stopped = false;
    const level = Number($('spice').value);
    const answer = reply(chat.prompt, { model: chat.model, spice: level });
    const wrap = row(chat, 'bot', '');
    const body = wrap.querySelector('.text');
    body.classList.add('typing');
    render();

    await sleep(300 + Math.random() * 500);
    // A crisis reply appears whole and cannot be stopped half way.
    if (!answer.serious && !reducedMotion) {
      const chars = Array.from(answer.text);
      for (let i = 1; i <= chars.length && !stopped; i++) {
        body.textContent = chars.slice(0, i).join('');
        follow();
        await sleep(8 + Math.random() * 25);
      }
    }
    if (answer.serious || !stopped) body.textContent = answer.text;
    body.classList.remove('typing');
    follow();
    busy = null;
    render();
    if (!answer.serious) {
      tools(chat, wrap, chat.prompt);
      bill(chat.prompt, body.textContent, level);
    }
  }

  function ask(text) {
    if (busy || !text) return;
    const chat = current || create(text);
    chat.prompt = text;
    row(chat, 'user', text);
    open(chat);
    respond(chat);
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

  for (const [key, m] of Object.entries(MODELS)) {
    const b = el('button', '', m.name);
    b.type = 'button';
    b.title = m.tagline;
    b.setAttribute('role', 'radio');
    b.setAttribute('aria-checked', String(key === model));
    b.onclick = () => {
      model = key;
      for (const other of $('models').children) other.setAttribute('aria-checked', String(other === b));
    };
    $('models').append(b);
  }

  for (const b of document.querySelectorAll('.example')) {
    b.onclick = () => ask(b.textContent.replace(/[“”→]/g, '').trim());
  }

  $('composer').addEventListener('submit', (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (busy || !text) return;
    input.value = '';
    ask(text);
  });
  input.addEventListener('input', render);
  input.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || e.shiftKey || e.isComposing) return;
    e.preventDefault();
    $('composer').requestSubmit();
  });

  action.onclick = () => {
    if (busy) stopped = true;
    else respond(current);
  };
  $('new-chat').onclick = () => open(null);
  $('new-chat-top').onclick = () => open(null);
  $('upgrade').onclick = () => $('upsell').showModal();
  $('menu').onclick = () => {
    $('menu').setAttribute('aria-expanded', String(sidebar.classList.toggle('open')));
  };
  // On small screens the open sidebar closes when you click beside it.
  $('main').addEventListener('click', (e) => {
    if (!e.target.closest('#menu')) sidebar.classList.remove('open');
  });

  render();
})();
