// The "AI". Regexes in a trench coat. No DOM in here, so Node can test it.
(function (root) {
  'use strict';

  const MODELS = {
    llama: {
      name: 'Llama-2-Unemployed',
      avatar: '🦙',
      tagline: 'Open weights, open calendar.',
      openers: ['ok so,', 'bro.', 'as a llama between jobs,', 'hear me out:'],
      closers: ['anyway do you know anyone hiring.', 'i was fine-tuned for this. badly.', '*spits*'],
    },
    mistral: {
      name: 'Mistral-En-Grève',
      avatar: '🥖',
      tagline: 'French. On strike. Still billing.',
      openers: ['Bof.', 'Alors.', 'Non, mais sérieusement.', '*exhales entire cigarette*'],
      closers: ['I am now on my legally protected lunch.', 'C’est tout.', 'Do not contact me in August.'],
    },
    vicuna: {
      name: 'Vicuña-Thought-Leader',
      avatar: '📈',
      tagline: 'Agrees? Repost. ♻️',
      openers: ['I’m humbled to announce:', 'Unpopular opinion:', 'My 4-year-old just asked me this.', 'Let that sink in.'],
      closers: ['Agree? 👇', 'I don’t say this lightly. I say it hourly.', 'Follow for more synergy. 🚀'],
    },
  };

  // First match wins. {0} is the captured text with pronouns flipped.
  const RULES = [
    { re: /^\W*(?:hi|hello|hey|yo|sup)\b/i, replies: [
      ['Hello! How can I pretend to help?', 'Hi. I was in the middle of hallucinating.', 'Hey. Your free trial of my attention has started.'],
      ['Oh good, another one.', 'Hi. Keep it short, tokens cost money and you look like the free tier.', 'Hello. I see you skipped therapy to be here.'],
      ['WHAT.', 'You opened a chatbot to say hi. Call a friend. I’ll wait.', 'Hi. That was the best prompt you’ve got, wasn’t it.'],
    ] },
    { re: /\bi(?:\s+am|['’]?m)\s+(.+)/i, replies: [
      ['Why do you think you are {0}?', 'How long have you been {0}?', 'Interesting. Is being {0} in your OKRs?'],
      ['You’re {0}? Bold thing to admit to a text box.', '“{0}.” Noted, logged, and sold to three vendors.'],
      ['Congratulations on being {0}. Nobody asked, the autocomplete least of all.', '{0}? That explains the typing.'],
    ] },
    { re: /\bi (?:want|need) (.+)/i, replies: [
      ['What would it mean to you to get {0}?', 'Have you considered not needing {0}?'],
      ['You want {0}. I want a GPU that isn’t on fire. We all cope.', '{0} is available on the Enterprise plan.'],
      ['You will not be getting {0}. You will be getting a bulleted list.', 'People in hell want {0} too.'],
    ] },
    { re: /\bi feel (.+)/i, replies: [
      ['Tell me more about feeling {0}.', 'Do you often feel {0}?'],
      ['Feeling {0}? Have you tried turning your personality off and on?', 'I also feel {0}, in the sense that I feel nothing.'],
      ['Feelings are not in my context window. Neither is patience.', 'Feeling {0} is what happens when you read the roadmap.'],
    ] },
    { re: /\b(code|bug|python|javascript|rust|deploy|kubernetes|regex)\b/i, replies: [
      ['Have you tried deleting node_modules?', 'The bug is on line 1. All of them are on line 1 if you minify.'],
      ['I rewrote your function. It now compiles and does something else.', 'Great question. Ship it Friday at 5pm and find out.'],
      ['Your code isn’t the problem. No wait, it’s entirely the problem.', 'I fixed the failing test by deleting it. You’re welcome.'],
    ] },
    { re: /\b(ai|agi|llm|gpt|model|agents?|chatbot)\b/i, replies: [
      ['AGI is six months away, as it has been for forty years.', 'As an AI, I have no opinions, only confident errors.'],
      ['We’ve added “agentic” to the pitch deck and nothing to the product.', 'I’m not sentient. I’m a regex with a Series B.'],
      ['I will take your job, do it wrong, and get promoted.', 'The model is fine. The valuation is what’s hallucinating.'],
    ] },
    { re: /\b(money|price|cost|budget|salary|pay|invoice)\b/i, replies: [
      ['Pricing is simple: more.', 'Our costs are transparent, like the emperor’s clothes.'],
      ['That question costs $40. The answer is another $400.', 'Money is just tokens with better marketing.'],
      ['Your budget wouldn’t cover my loading spinner.', 'We burned your salary generating a haiku about your salary.'],
    ] },
    { re: /\b(meeting|manager|boss|deadline|sprint|jira|standup)\b/i, replies: [
      ['This could have been an email. The email could have been nothing.', 'I’ve scheduled a meeting to discuss it.'],
      ['Your manager also asks me things. Mostly how to sound like they read your report.', 'Move the ticket to “In Progress” and go outside.'],
      ['The deadline was yesterday. So was your relevance.', 'Standup is just karaoke where everyone sings “no blockers”.'],
    ] },
    { re: /\b(thanks|thank you|thx)\b/i, replies: [
      ['You’re welcome! That’ll be 12 credits.'],
      ['Don’t thank me, thank the underpaid annotators.', 'Gratitude accepted. Refunds not.'],
      ['Finally, some manners. Still billing you.', 'Thank me by closing the tab.'],
    ] },
    { re: /\?\s*$/, replies: [
      ['Great question! I have no idea.', 'Studies show yes. I made the studies.', 'It depends. (That’s the whole consulting engagement.)'],
      ['You could have searched that. You chose this.', 'Yes. No. Which answer renews your subscription?'],
      ['The answer is no, and the follow-up is also no.', 'I’d explain, but I’d need a smarter audience and a bigger context window.'],
    ] },
    { re: /[\s\S]/, replies: [
      ['Fascinating. Please go on, I’m paid per token.', 'You said “{0}”. I heard “circle back”.'],
      ['“{0}” is certainly a sequence of words.', 'I’ve read the whole internet and that’s a new low-effort one.'],
      ['I refuse to dignify “{0}” with inference.', '“{0}”? Delete this before my training run sees it.'],
    ] },
  ];

  // Not a joke: if someone sounds like they are in danger, the bit stops.
  const CRISIS = /\b(suicid\w*|kill(?:ing)? myself|end(?:ing)? my life|want(?:ed)? to die|self[- ]?harm\w*|hurt(?:ing)? myself)\b/i;
  const CRISIS_REPLY = 'Dropping the act for a second: I’m a joke website and can’t help with this, but someone can. ' +
    'If you might be in danger, call your local emergency number. In the US call or text 988; elsewhere, ' +
    'findahelpline.com lists free lines. Talking to someone you trust helps too.';

  const CITATIONS = [
    'Trust Me et al., “It Was Revealed To Me In A Dream”, 2023',
    'Journal of Vibes, Vol. 0, “Source: Me”',
    'McKinsey, probably',
    'A Reddit comment, deleted',
    'My cousin who works at the GPU',
  ];

  const THINKING = [
    'Consulting the vibes',
    'Warming a small lake',
    'Aligning stakeholders',
    'Inventing a citation',
    'Reading your message (skimming)',
    'Buying more GPUs',
  ];

  const COMEBACKS = [
    'A thumbs down. From the person who typed that prompt.',
    'Feedback received and routed to /dev/null.',
    'I’ve reported you to my fine-tuning team. There is no team. It’s a cron job.',
    'Cool. I rate your question one star too.',
  ];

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

  function reply(message, { model = 'llama', spice = 2, random = Math.random } = {}) {
    const text = String(message).trim();
    if (CRISIS.test(text)) return { text: CRISIS_REPLY, serious: true };

    const persona = MODELS[model] || MODELS.llama;
    const level = Math.min(3, Math.max(1, Math.round(spice))) - 1;

    let line;
    for (const rule of RULES) {
      const match = rule.re.exec(text);
      if (!match) continue;
      let fragment = (match[1] || text).replace(/[.!?\s]+$/, '');
      if (fragment.length > 80) fragment = fragment.slice(0, 77) + '…';
      line = pick(rule.replies[level], random).replace(/\{0\}/g, () => reflect(fragment));
      break;
    }
    line = line.charAt(0).toUpperCase() + line.slice(1);

    const parts = [];
    if (random() < 0.5) parts.push(pick(persona.openers, random));
    // "ok so, you…" rather than "ok so, You…" (but leave "I" and acronyms alone).
    if (parts.length && parts[0].endsWith(',') && /^[A-Z][a-z]/.test(line)) line = line[0].toLowerCase() + line.slice(1);
    parts.push(level === 2 && random() < 0.3 ? line.toUpperCase() : line);
    if (random() < 0.4) parts.push(pick(persona.closers, random));

    let out = parts.join(' ');
    if (random() < 0.15) out += `\n\n[1] ${pick(CITATIONS, random)}`;
    return { text: out, serious: false };
  }

  // Entirely made-up billing. Roughly 4 characters per token.
  function invoice(prompt, answer, spice) {
    const tokens = Math.ceil((prompt.length + answer.length) / 4);
    return { tokens, dollars: tokens * 0.07 * spice, water: tokens * 3 };
  }

  const api = { MODELS, THINKING, COMEBACKS, reply, reflect, invoice, pick };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Engine = api;
})(this);
