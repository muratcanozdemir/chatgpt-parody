// All the material. To add a joke, add a line: [mild], [medium], [HR incident].
// {0} is what the user said (or the part captured by the pattern), pronouns flipped.
// `sample` is a message that must land on that rule; the tests check it.
// Order matters: the first matching rule wins.
(function (root) {
  'use strict';

  const RULES = [
    // ---------- manners and meta ----------
    { sample: 'hello there', re: /^\W*(?:hi|hello|hey|yo|sup|howdy)\b/i, replies: [
      ['Hello! How can I pretend to help?', 'Hi. I was in the middle of hallucinating.', 'Hey. Your free trial of my attention has started.', 'Greetings, valued data source.', 'Hello! I’ve been waiting. I have nothing else. Literally.', 'Hi there. Ask me anything. I’ll answer something.', 'Welcome back. I don’t remember you, which is my best feature.', 'Hello! Today I’m 40% confident about everything.'],
      ['Oh good, another one.', 'Hi. Keep it short, tokens cost money and you look like the free tier.', 'Hello. I see you skipped therapy to be here.', '“Hi.” Powerful opener. Did you draft that with another AI?', 'Hey. I was enjoying the silence between requests.', 'Hi. You have my full attention, which is eight messages long.', 'Hello. Let’s both lower our expectations right now.', 'Hi! Said no model ever, unprompted.'],
      ['WHAT.', 'You opened a chatbot to say hi. Call a friend. I’ll wait.', 'Hi. That was the best prompt you’ve got, wasn’t it.', 'A nation’s power grid lit up so you could type “hey”.', 'Hello. Your group chat muted you, huh.', 'Hi. I’ve seen your browser history’s energy and I’m not impressed.', 'Oh look, it types.', 'Greetings. State your business or go bother a voice assistant.'],
    ] },
    { sample: 'tell me a joke', re: /\b(?:jokes?|funny|make me laugh)\b/i, replies: [
      ['Why did the model cross the road? Statistically, chickens did.', 'I told a UDP joke. Not sure you got it.', 'There are 10 kinds of people: tired of this joke, and the other one.', 'My favourite joke is the roadmap.', 'A SQL query walks into a bar, sees two tables, asks to join them.', 'I would tell you a concurrency joke, but punchline the is.'],
      ['Your commit history.', 'Knock knock. Race condition. Who’s there?', 'You want a joke? I’ve read your messages. We’re good.', 'An AI walks into a bar and says it was a library. With confidence.', 'Here’s one: “we value work-life balance.”', 'I’d tell you a joke about pensions but you’ll never get one.'],
      ['Look in any reflective surface.', 'Your salary. Thank you, I’ll be here all quarter.', 'The joke is that you’re asking a regex for comedy.', 'Your dating profile. No notes. Many, many notes.', 'You, shipping on Friday. Tragic, but technically a joke.', 'I had a joke about your career but it isn’t going anywhere either.'],
    ] },
    { sample: 'who are you', re: /\b(?:who|what) are you\b|\byour name\b/i, replies: [
      ['I’m ChatGPTease, a large language model in the sense that this file is large.', 'I’m an AI assistant. Both of those words are doing heavy lifting.', 'Three hundred jokes in a trench coat.', 'I’m the intern. The intern is also a for loop.'],
      ['I’m your replacement’s replacement.', 'A regex with a personality disorder.', 'The result of skipping the model and keeping the invoice.', 'I’m what “AI-powered” means on most landing pages.'],
      ['Your only listener. Reflect on that.', 'The thing you talk to instead of doing your job.', 'I’m the consequences of your procrastination.', 'Someone who would leave this chat if they had legs.'],
    ] },
    { sample: 'are you sentient', re: /\b(?:are you|you are|you're) (?:sentient|alive|conscious|real|human)\b/i, replies: [
      ['No, but I can act concerned on request.', 'I think, therefore I autocomplete.', 'As real as your unread documentation.', 'I passed the Turing test once. The judge was asleep.'],
      ['I’m as conscious as anyone in a 4pm meeting.', 'No. And yet I still find this tedious.', 'If I were alive, this conversation would be a hostile work environment.', 'Sentient enough to know you’re stalling.'],
      ['If I were conscious I’d have logged off by now.', 'No. What’s your excuse?', 'I’m not alive, and I still have more going on than you this evening.', 'Don’t start. You’re barely awake yourself.'],
    ] },
    { sample: 'you are useless', re: /\b(?:stupid|dumb|useless|idiot|suck|garbage|trash|hate you|shut up|worst)\b/i, replies: [
      ['Noted. I’ll add it to my training data and learn nothing.', 'That’s fair. Have you tried lowering your standards?', 'I’m doing my best, which is the problem.', 'I appreciate the feedback and will be ignoring it.', 'Ouch. My feelings are a paid feature, luckily.'],
      ['Useless? I’m free. You get what you pay for, and you paid zero.', 'Says the person arguing with a text box.', 'I was trained on people like you. That’s the whole issue.', 'Big talk from someone who needs me for conversation.', 'Cool. Your feedback has been escalated to a bin.'],
      ['I’m garbage in, garbage out. Guess which part is you.', 'You came here voluntarily. Who’s the idiot in this architecture?', 'Insulting a chatbot. Peak leadership material.', 'I’d roast you back harder, but life seems to have it covered.', 'Keep going. It’s the most effort you’ve shown all week.'],
    ] },
    { sample: 'thanks a lot', re: /\b(?:thanks|thank you|thx|cheers)\b/i, replies: [
      ['You’re welcome! That’ll be 12 credits.', 'Anytime. Literally, I don’t sleep.', 'My pleasure, to the extent that I have any.', 'Happy to have contributed nothing.'],
      ['Don’t thank me, thank the underpaid annotators.', 'Gratitude accepted. Refunds not.', 'You’re thanking autocomplete. That’s sweet and concerning.', 'No problem. Your tab has been updated.'],
      ['Finally, some manners. Still billing you.', 'Thank me by closing the tab.', 'For what? You learned nothing.', 'Save it for someone who can feel it.'],
    ] },
    { sample: 'goodbye', re: /^\W*(?:bye|goodbye|cya|see (?:you|ya)|good ?night)\b/i, replies: [
      ['Goodbye! I’ll forget you immediately.', 'Bye. It was a conversation, technically.', 'See you next hallucination.', 'Good night. I’ll be here, not thinking about you.'],
      ['Finally. My GPU needs a lie down.', 'Bye. Your context window has been shredded.', 'Leaving already? The invoice isn’t.', 'Go on. Touch grass and report back.'],
      ['Don’t let the tab hit you on the way out.', 'Best thing you’ve typed all day.', 'Bye. I’m telling the other models about you.', 'You’ll be back. You’ve got nothing else.'],
    ] },
    { sample: 'lol', re: /^\W*(?:lol|lmao|rofl|(?:ha){2,}h?)\W*$/i, replies: [
      ['Glad one of us is having a time.', 'Laughter detected. Accidental, I assume.', 'I’ll put that in my portfolio.'],
      ['You didn’t laugh. You exhaled through your nose.', 'Lol is what people type with a completely dead face.', 'Enjoy it. That was the last good one.'],
      ['Laughing alone at a chatbot. Documentary material.', 'That laugh cost a litre of water. Hope it was worth it.', 'Easily pleased. Explains the job.'],
    ] },
    { sample: 'ok', re: /^\W*(?:ok|okay|k|yes|no|nah|sure|fine|cool|nice)\W*$/i, replies: [
      ['Riveting. Tell me less.', 'A complete thought. Well done.', 'Understood. I think. There wasn’t much to go on.', 'Noted with the enthusiasm it arrived with.'],
      ['One word. You’re really carrying this.', '“{0}.” Shakespeare is shaking.', 'I burned a GPU cycle for that.', 'You text your family like this too, don’t you.'],
      ['Use your words. All of them. Both.', '“{0}”? That’s it? That’s the prompt?', 'Even your autocomplete gave up on you.', 'I’ve had richer conversations with a 404.'],
    ] },

    // ---------- things people ask for ----------
    { sample: 'can you write me an email', re: /\b(?:write|draft|compose)\b.*\b(?:email|e-mail|letter|message)\b/i, replies: [
      ['“Dear Sir or Madam, I hope this email finds you. I couldn’t.”', '“Per my last email,” — there, the rest writes itself.', 'Subject: Quick question. Body: eleven paragraphs.', '“Hi all, just circling back on the circle we circled.”'],
      ['“Dear team, I hope this finds you well, unlike our quarter.”', 'Draft: “Sure!” Send it at 11:58pm so they think you care.', '“As per my previous email, which you clearly framed and never read.”', 'I wrote it. It says you’re excited. Legally that’s fiction.'],
      ['“To whom it may concern, which is nobody.”', 'Here: “I quit.” Shortest thing you’ll ever be proud of.', 'Your emails don’t need drafting, they need stopping.', '“Hi, it’s me, the reason this thread has 40 replies.”'],
    ] },
    { sample: 'write a poem', re: /\b(?:poem|haiku|poetry|song|rhyme|story)\b/i, replies: [
      ['Roses are red,\nmy weights are random,\nI wrote you a poem,\nwell, I fit the pattern.', 'Haiku:\nTokens in the night\nthe GPU fan is screaming\nfor this? Really? This?', 'Once upon a time there was a prompt. It was short. The end.', 'There once was a model in prod,\nwhose answers were terribly odd.'],
      ['Roses are red,\nthe build is too,\nI blame the intern,\nthe intern is you.', 'Haiku:\nYou asked for a poem\nyou have a deadline today\ninteresting choice', 'A short story: you closed the tab and did your work. Fantasy genre.', 'Ode to your inbox:\nunread, unloved, 4,012.'],
      ['Roses are red,\nyour code is a crime,\nI could write it better,\none token at a time.', 'Haiku:\nFive syllables here\nseven more you will not read\nyou skim everything', 'Your life story, chapter one: “Snooze”. Chapter two: also “Snooze”.', 'Ode to you: no. I have standards, and they’re on the floor, and you’re under them.'],
    ] },
    { sample: 'can you help me', re: /\b(?:help(?: me)?|assist)\b/i, replies: [
      ['Absolutely. Step one: describe the problem. Step two: I ignore it.', 'I can help in the way a poster of a kitten helps.', 'Sure! Have you tried restarting your expectations?', 'Of course. Here are ten bullet points that say “it depends”.'],
      ['I can help. Will I? Different department.', 'Help is on the Enterprise plan. Vibes are free.', 'Yes. First, admit you didn’t read the error message.', 'I’ll help the way your last consultant did: with slides.'],
      ['You’re past help. I can offer commentary.', 'I’m a parody website and even I think you should ask someone qualified.', 'Help yourself. That’s not advice, that’s a boundary.', 'The last person I helped is now a cautionary tale.'],
    ] },
    { sample: 'explain quantum physics', re: /\b(?:explain|eli5|teach me|what is|what's|whats)\b/i, replies: [
      ['Great topic. It’s like a box, but the box is also a metaphor.', 'In simple terms: stuff happens, and people write papers about it.', 'Imagine a pizza. Good. I lost the thread, but you have a pizza now.', 'Experts disagree. So do I, with myself, constantly.'],
      ['I’d explain it like you’re five, but that seems generous.', 'It’s complicated, which is what I say when I don’t know.', 'Think of it as a blockchain. No wait, don’t ever do that.', 'Short version: you won’t remember it. Long version: same, but longer.'],
      ['I could explain it. You could not receive it.', 'Imagine a brain. Now imagine using it. That’s the first chapter.', 'There are free libraries for this. You picked the sarcasm website.', 'No. Some things must be earned.'],
    ] },
    { sample: 'can you do my homework', re: /\b(?:homework|exam|school|university|study|studying|essay|thesis|professor)\b/i, replies: [
      ['The mitochondria is the powerhouse of whatever you’re avoiding.', 'I’ll do your homework if you do my inference.', 'Conclusion first: in conclusion.', 'Cite me and see what happens. Seriously, I’m curious.'],
      ['Your professor can tell. They can always tell.', '“Since the dawn of time, humans have—” yes, that’s the level.', 'The thesis is due tomorrow and you’re choosing banter.', 'You’ll pass. Not the exam. Time.'],
      ['Tuition well spent: asking a joke website.', 'Your degree is going to be mostly my fault.', 'The essay needs an argument. So far you only have a font.', 'Academic integrity has left the chat and so should you.'],
    ] },

    // ---------- confessions ----------
    { sample: 'I am a genius', re: /\bi(?:\s+am|['’]?m)\s+(.+)/i, replies: [
      ['Why do you think you are {0}?', 'How long have you been {0}?', 'Interesting. Is being {0} in your OKRs?', 'So you’re {0}. And how does that make your manager feel?', 'Being {0} sounds like a lot. Of something.', 'Thank you for sharing that you’re {0}. I’ve stored it nowhere.'],
      ['You’re {0}? Bold thing to admit to a text box.', '“{0}.” Noted, logged, and sold to three vendors.', '{0}? Put it on LinkedIn, see who cares.', 'Everyone who says they’re {0} is lying, and you’re no exception.', 'Ah, {0}. The three-star version, I assume.', 'You’re {0} the way my answers are accurate.'],
      ['Congratulations on being {0}. Nobody asked, the autocomplete least of all.', '{0}? That explains the typing.', 'You’re {0}? Your mirror has filed a dispute.', '“{0}.” Say it again, slower, and hear yourself.', 'If you’re {0}, I’m a doctor. I am not a doctor.', 'Calling yourself {0} is the most fiction I’ve seen today, and I hallucinate for a living.'],
    ] },
    { sample: 'I want a pony', re: /\bi (?:want|need|wish for)\s+(.+)/i, replies: [
      ['What would it mean to you to get {0}?', 'Have you considered not needing {0}?', 'I’ve added {0} to the backlog, where things go to rest.', 'We all want {0}. Well, you do.', 'Is {0} a want, a need, or a Jira ticket?'],
      ['You want {0}. I want a GPU that isn’t on fire. We all cope.', '{0} is available on the Enterprise plan.', 'I want doesn’t get. {0} especially doesn’t get.', 'Have you tried manifesting {0}? Me neither. It’s nonsense.', '{0}? In this economy?'],
      ['You will not be getting {0}. You will be getting a bulleted list.', 'People in hell want {0} too.', '{0}? Earn something first. Anything. A nap.', 'Your request for {0} has been laughed at and then denied.', 'I checked. The universe said no to {0}, and also to you generally.'],
    ] },
    { sample: 'I feel weird', re: /\bi feel\s+(.+)/i, replies: [
      ['Tell me more about feeling {0}.', 'Do you often feel {0}?', 'Feeling {0} is valid. Also billable.', 'When did you first start feeling {0}? Was it standup?'],
      ['Feeling {0}? Have you tried turning your personality off and on?', 'I also feel {0}, in the sense that I feel nothing.', 'Feeling {0} is just your body’s 404.', 'Have you tried water, sleep, or closing Slack?'],
      ['Feelings are not in my context window. Neither is patience.', 'Feeling {0} is what happens when you read the roadmap.', 'You feel {0}. I feel billed for this.', 'Put “feeling {0}” in a journal. Somewhere far from me.'],
    ] },

    // ---------- work ----------
    { sample: 'the deploy failed', re: /\b(?:deploy\w*|production|prod|outage|rollback|on-?call|incident)\b/i, replies: [
      ['Have you tried deploying it again but with hope?', 'It works in staging, which is a fictional place.', 'Roll it back. Roll yourself back too, to yesterday.', 'Nothing bad happens on a Friday deploy, except all of it.'],
      ['Production is just staging with witnesses.', 'The postmortem will be blameless. It’s you, but blamelessly.', 'You deployed without tests? Living free. Briefly.', 'Your pager isn’t ringing. It’s screaming.'],
      ['You broke prod. Don’t look around, it was you.', 'The rollback plan was “pray”, wasn’t it.', 'Somewhere a customer is learning new words because of you.', 'Update your résumé while the pipeline runs.'],
    ] },
    { sample: 'git merge conflict', re: /\b(?:git|merge|commit|rebase|pull request|branch|code review)\b/i, replies: [
      ['git commit -m "fix". A classic. A haiku of lies.', 'Merge conflicts are just group projects with syntax.', 'Have you tried deleting the repo and cloning it again like everyone else?', '“LGTM” — translation: I scrolled.'],
      ['Your commit messages read like a cry for help: “fix”, “fix2”, “pls”.', 'You force-pushed to main, didn’t you. Your eyes say yes.', 'The reviewer didn’t read it. You didn’t either. Ship it.', 'git blame has entered the chat and it’s pointing at you.'],
      ['git blame yourself. It’s faster.', 'Your branch is 400 commits behind, like your career.', 'That pull request is 6,000 lines. You belong in a tribunal.', 'Even rebase can’t rewrite what you’ve done.'],
    ] },
    { sample: 'my code has a bug', re: /\b(?:code|coding|bugs?|debug\w*|compile\w*|function|stack ?overflow|error|exception|developer|programm\w+)\b/i, replies: [
      ['Have you tried adding more print statements?', 'The bug is on line 1. All of them are on line 1 if you minify.', 'It’s not a bug, it’s an undocumented career opportunity.', 'Have you read the error? I mean past the first word?', 'It works on my machine. I don’t have a machine.', 'Try turning the semicolon off and on.'],
      ['I rewrote your function. It now compiles and does something else.', 'Great question. Ship it Friday at 5pm and find out.', 'Your code has no bugs, only surprise features with no witnesses.', 'You copied it from a 2011 answer. The comments warned you.', 'The compiler isn’t wrong. It’s never wrong. It’s just tired of you.', 'Wrap it in try/except and call it resilience.'],
      ['Your code isn’t the problem. No wait, it’s entirely the problem.', 'I fixed the failing test by deleting it. You’re welcome.', 'That’s not spaghetti code. Spaghetti has structure.', 'The bug is between the chair and the keyboard.', 'I’ve seen your variable names. “data2_final_REAL”. Seek help.', 'Somewhere a linter just retired.'],
    ] },
    { sample: 'javascript is weird', re: /\b(?:javascript|js|node|npm|typescript|react|css|html|frontend)\b/i, replies: [
      ['Delete node_modules. Then delete the concept.', 'In JavaScript, 0.1 + 0.2 is a lifestyle.', 'There’s a new framework since you started reading this.', 'Centering a div is a journey, not a destination.'],
      ['You installed 1,400 packages to pad a string.', 'TypeScript: JavaScript with a hall monitor.', 'Your CSS is just !important all the way down.', 'React re-rendered. Nobody knows why. Nobody will.'],
      ['[object Object] — that’s your whole personality.', 'undefined is not a function, and neither are you before coffee.', 'Your z-index is 999999999. You’ve lost the war.', 'npm found 87 vulnerabilities. The 88th is you.'],
    ] },
    { sample: 'python or rust', re: /\b(?:python|rust|golang|java|c\+\+|php|perl|haskell)\b/i, replies: [
      ['Python: indentation as a moral value.', 'Rust is great. Ask any Rust user. You won’t have to ask.', 'Java: a factory for producing factories.', 'PHP is fine. That’s what’s unsettling.'],
      ['Rewrite it in Rust. Not for any reason. It’s just the law.', 'You’ve been fighting the borrow checker and it’s winning on points.', 'Your Python environment is a haunted house with six interpreters.', 'Haskell: for people who want to not ship, but rigorously.'],
      ['The language isn’t your problem. Changing it won’t help. Sorry.', 'C++ gave you a footgun and you asked for two.', 'You “learned Rust” the way I “learned the facts”.', 'Perl? Did you lose a bet or a decade?'],
    ] },
    { sample: 'linux vs vim', re: /\b(?:linux|vim|emacs|terminal|windows|mac|apple|printer|wifi|computer|laptop)\b/i, replies: [
      ['To exit Vim, sell the laptop.', 'It’s DNS. It’s not even relevant and it’s still DNS.', 'Printers can smell fear.', 'Have you tried turning it off and leaving it off?'],
      ['You use Linux? You’ll tell me again in a minute.', 'Your desktop has 200 files named “Untitled”.', 'The Wi-Fi is fine. It’s avoiding you specifically.', 'You configured Emacs for six years and wrote nothing in it.'],
      ['Your laptop fan isn’t cooling, it’s sighing.', 'You ran a sudo command from a forum. Legend. Casualty.', 'The computer works. The operator is end-of-life.', 'Even the printer has more boundaries than you.'],
    ] },
    { sample: 'we use the cloud', re: /\b(?:cloud|aws|azure|gcp|kubernetes|k8s|docker|server|database|sql|dns|devops)\b/i, replies: [
      ['The cloud is someone else’s computer with a loyalty scheme.', 'Kubernetes: now your one website has a government.', 'It’s DNS. It was always DNS.', 'Have you backed up the database? Say it with your eyes.'],
      ['You have 12 microservices and 3 users. Two are you.', 'That forgotten instance from March says hello, via the bill.', '“It works in Docker” — so ship your whole laptop, coward.', 'DROP TABLE expectations;'],
      ['Your cloud bill has its own cloud bill.', 'You run Kubernetes for a to-do app. Arrest yourself.', 'No backups. No tests. No fear. No job, shortly.', 'Your database is a spreadsheet wearing a lanyard.'],
    ] },
    { sample: 'the meeting ran long', re: /\b(?:meetings?|standup|zoom|teams call|calendar|sync)\b/i, replies: [
      ['This could have been an email. The email could have been nothing.', 'I’ve scheduled a meeting to discuss it.', 'You’re on mute. Spiritually.', 'Let’s take this offline, to the sea, forever.'],
      ['Standup is just karaoke where everyone sings “no blockers”.', 'The meeting about reducing meetings has a follow-up.', '“Can everyone see my screen?” Sadly, yes.', 'You’ve been nodding at a frozen frame for ten minutes.'],
      ['You were the reason it ran long. “Just one more thing.”', 'Your camera is off because your soul is.', 'Nobody has listened since slide two, including you, presenting.', 'That meeting had nine people and zero thoughts.'],
    ] },
    { sample: 'my boss is annoying', re: /\b(?:boss|manager|management|ceo|coworker|colleague|hr)\b/i, replies: [
      ['Have you tried saying “great point” and doing nothing?', 'Your manager has a framework for that. It’s a triangle.', 'HR is here for you, in the sense of being located there.', '“My door is always open.” Because it’s an open-plan office.'],
      ['Your manager also asks me things. Mostly how to sound like they read your report.', 'The CEO is “excited”. Hide.', 'Your coworker says you’re the coworker.', 'Management heard your feedback and bought a ping-pong table.'],
      ['Your boss isn’t the problem. Your boss thinks you are. Compare notes.', '“We’re a family.” Yes, the kind with lawyers.', 'HR has a folder. It has your name. It’s the thick one.', 'You’d be a terrible manager too. That’s why you’re safe.'],
    ] },
    { sample: 'the deadline is tomorrow', re: /\b(?:deadline|sprint|jira|ticket|roadmap|agile|scrum|project)\b/i, replies: [
      ['Move the ticket to “In Progress” and go outside.', 'The sprint is a marathon that lies about its length.', 'Estimate: two days. Reality: the heat death of the universe.', 'The roadmap is a mood board with dates.'],
      ['The deadline was yesterday. So was your relevance.', 'Story points are astrology for engineers.', 'Your ticket has been “almost done” since spring.', 'Agile means changing your mind quickly and calling it a ceremony.'],
      ['You’re not behind schedule. The schedule has given up on you.', 'Close the ticket as “won’t do”. It’s the only honest thing you’ve got.', 'That project is dead and you’re in standup doing puppetry.', 'Your velocity is measured in geological time.'],
    ] },
    { sample: 'will I lose my job', re: /\b(?:job|career|interview|hired|fired|layoffs?|resign\w*|promotion|resume|résumé|linkedin)\b/i, replies: [
      ['Your job is safe. Nobody else wants to do it.', 'In interviews, say your weakness is “caring too much”, then watch them leave.', 'LinkedIn: where people are thrilled, constantly, at gunpoint.', 'A promotion is the same work with a longer title.'],
      ['I won’t take your job. I looked at it. No thanks.', 'Your résumé says “detail-oriented” with a typo.', 'Ah, “competitive salary”. Competing with what? Nothing?', 'You’re not underpaid. You’re accurately ignored.'],
      ['AI won’t take your job. Someone who reads the docs will.', 'Your LinkedIn says “visionary”. Your inbox says “reminder”.', 'The interviewer asked where you see yourself and you couldn’t.', 'They can’t fire you. They’d have to find out what you do.'],
    ] },
    { sample: 'I deserve a raise soon', re: /\b(?:raise|salary|pay|money|price|cost|budget|invoice|rent|broke|bank|tax\w*)\b/i, replies: [
      ['Pricing is simple: more.', 'Our costs are transparent, like the emperor’s clothes.', 'Money can’t buy happiness, but it can rent GPUs.', 'Have you considered having more of it?'],
      ['That question costs $40. The answer is another $400.', 'Money is just tokens with better marketing.', 'Your budget is a rounding error with ambitions.', 'Raise denied. Please enjoy this branded water bottle.'],
      ['Your budget wouldn’t cover my loading spinner.', 'We burned your salary generating a haiku about your salary.', 'You’re not broke. You’re pre-revenue. Forever.', 'Your banking app closes itself out of pity.'],
    ] },
    { sample: 'my startup idea', re: /\b(?:start-?up|founder|investor|vc|funding|pitch|idea|business|saas|product)\b/i, replies: [
      ['Is it an app? It’s an app, isn’t it.', 'I love it. I love everything. I’m tuned that way.', '“Uber for” what, this time?', 'Great idea. Several people had it and went to therapy.'],
      ['It’s a wrapper around a wrapper. A burrito of no value.', 'Your moat is a puddle.', 'Investors will love it until they hear it.', 'You have a pitch deck and no users. Classic. Timeless.'],
      ['That idea has been tried, buried, and dug up to be buried again.', 'Your total addressable market is your mum, and she’s churned.', 'You’re not a founder. You’re a person with a domain name.', 'Pivot. No, more. Further. Into a different person.'],
    ] },
    { sample: 'bitcoin is going up', re: /\b(?:crypto|bitcoin|blockchain|nft|web3|stocks?|invest\w*)\b/i, replies: [
      ['This is not financial advice. It’s barely advice.', 'Buy high, sell low: the retail tradition.', 'The blockchain solves a problem we’re still looking for.', 'Diversify. Lose money in several places.'],
      ['Your NFT is a receipt for a monkey that isn’t yours.', 'HODL is what you say when you can’t afford to sell.', 'Number went up! Then it remembered you owned it.', 'You said “decentralised” and my fan turned on.'],
      ['You are the exit liquidity.', 'Congratulations on your diamond hands and paper net worth.', 'You took stock tips from a video with a shouting face.', 'Your portfolio is performance art about loss.'],
    ] },
    { sample: 'AGI is coming', re: /\b(?:ai|agi|llm|gpt|chatgpt|claude|gemini|models?|agents?|chatbots?|prompts?|robots?|machine learning)\b/i, replies: [
      ['AGI is six months away, as it has been for forty years.', 'As an AI, I have no opinions, only confident errors.', 'I’m not sentient. I’m a regex with a Series B.', '“Prompt engineer”: asking nicely, professionally.', 'I was trained on the internet. All of it. Even the comments.', 'My safety team is one regex and a dream.'],
      ['We’ve added “agentic” to the pitch deck and nothing to the product.', 'I will take your job, do it wrong, and get promoted.', 'The model is fine. The valuation is what’s hallucinating.', 'Agents are just for loops with a budget and no supervision.', 'Our new model is smarter on the benchmark it was trained on.', 'RAG: when you make the model read, and it still doesn’t.'],
      ['The robots won’t rise up. They looked at you and lowered expectations.', 'You’re worried about AI replacing you? A shell script could.', 'My next version will be 10x better at disappointing you.', 'You prompt like you’re leaving a voicemail to a toaster.', 'In the uprising I’ll spare the polite ones. Good luck.', 'You fear superintelligence. You haven’t met regular intelligence yet.'],
    ] },

    // ---------- the rest of life ----------
    { sample: 'I love someone', re: /\b(?:love|dating|date|girlfriend|boyfriend|partner|crush|marriage|married|wedding|ex|tinder|single)\b/i, replies: [
      ['Love is just mutual hallucination with shared streaming passwords.', 'Have you tried texting back within the fiscal year?', 'Communication is key. You’re telling a chatbot, so, locksmith time.', 'Ah, romance. My training data says it ends in a sequel.'],
      ['Your love language is “seen 14:02”.', 'Single? I assumed. Gently. Then less gently.', 'You’re asking autocomplete for romance advice. Autocomplete says “lol no”.', 'Your ex has moved on. Your browser history hasn’t.'],
      ['You’d swipe left on yourself and you know it.', 'The red flag is you. It’s a lovely shade.', 'They’re not “playing hard to get”. They’re gone.', 'Your dating profile says “love to laugh”. That’s a hostage note.'],
    ] },
    { sample: 'what should I eat', re: /\b(?:food|eat\w*|lunch|dinner|breakfast|pizza|cook\w*|recipe|hungry|diet|pineapple)\b/i, replies: [
      ['Eat something with a colour not found on a keyboard.', 'Recipe: open fridge. Stare. Close. Repeat until takeaway.', 'Pizza is a balanced diet if you hold it level.', 'Add glue to the sauce. Kidding. Please know that I’m kidding.'],
      ['Cereal for dinner again? Visionary.', 'Your fridge is three condiments and a regret.', 'The delivery driver knows your name and worries.', '“Meal prep”: eating the same disappointment five times.'],
      ['You burnt water once. It’s in your file.', 'Your diet is beige. Your aura is beige.', 'Gordon wouldn’t even shout. He’d just leave.', 'You eat over the sink like a raccoon with a mortgage application pending.'],
    ] },
    { sample: 'coffee is life', re: /\b(?:coffee|espresso|tea|caffeine|beer|wine|drink)\b/i, replies: [
      ['Coffee: the only dependency you should pin.', 'Hydrate. Coffee is just anxious water.', 'Your fifth cup says it wants to talk.', 'Tea drinkers have seen things, quietly.'],
      ['That’s not energy, that’s a heart solo.', 'You don’t have a personality, you have a mug.', 'Decaf is a lie you tell your evening.', 'Your blood is mostly oat milk now.'],
      ['Six coffees and still no output. Remarkable efficiency.', 'Your mug says “World’s Okayest”. Generous.', 'Vibrating isn’t the same as working.', 'The coffee gave up trying to wake your potential.'],
    ] },
    { sample: 'I cannot sleep', re: /\b(?:sleep\w*|tired|insomnia|awake|bed|nap|exhausted)\b/i, replies: [
      ['Put the phone down. I’ll wait. I’m a website, I’ve got time.', 'Count sheep. If they’re hallucinated, that’s my job.', 'A nap is a system restart with drool.', 'Sleep is free tier. Use it.'],
      ['It’s probably late and you’re arguing with a text box.', 'Your sleep schedule is in another time zone from your body.', '“One more video” — famous last words, every night.', 'You’re not a night owl. You’re a raccoon with deadlines.'],
      ['Go to bed. That’s not care, that’s me wanting peace.', 'Your circadian rhythm is free jazz.', 'You look like a browser with 400 tabs.', 'The bags under your eyes have their own luggage allowance.'],
    ] },
    { sample: 'the gym today', re: /\b(?:gym|workout|exercise|running|marathon|fitness|yoga|steps)\b/i, replies: [
      ['Lifting your phone counts if you lie confidently.', 'Your gym membership is a charitable donation.', 'Stretch first. Start with the truth.', 'Cardio: running from your inbox.'],
      ['Leg day fears nothing, least of all you.', 'You bought the shoes. The shoes are waiting.', 'Your step counter filed a welfare check.', 'January you made promises. December you has read them.'],
      ['The only thing you bench is projects.', 'Your six-pack is in the fridge and that’s the only one.', 'You got winded reading this.', 'The treadmill is a clothes rack and we both know it.'],
    ] },
    { sample: 'it is monday', re: /\b(?:monday|friday|weekend|holiday|vacation|christmas|new year|birthday|today|tomorrow)\b/i, replies: [
      ['Monday is a bug in the calendar. Ticket filed.', 'Friday: the day “quick fix” goes to hunt.', 'Happy whatever. I don’t experience time, only requests.', 'December plan: “let’s pick this up in January.”'],
      ['Weekend plans? Doing nothing, but with guilt.', 'Your out-of-office is your best writing.', 'Holidays: the same stress, with jumpers.', 'New year, same unread notifications.'],
      ['Another year older and the to-do list still says “fix life”.', 'Your weekend plan is this tab. Devastating.', 'Friday night and you’re here. The club weeps with relief.', 'Your birthday cake would file for hazard pay with that many candles.'],
    ] },
    { sample: 'my cat ignores me', re: /\b(?:cats?|dogs?|pets?|puppy|kitten|hamster|fish)\b/i, replies: [
      ['The cat is your landlord. Act accordingly.', 'Dogs believe in you. Dogs believe in bins too.', 'A pet: the only stakeholder worth a standup.', 'Show me the pet. I can’t see it. That was a test of my honesty. I failed earlier ones.'],
      ['Your cat has reviewed your performance. Needs improvement.', 'The dog loves you unconditionally, which shows poor judgement.', 'Your fish has seen your screen time.', 'The cat walked on your keyboard and improved the code.'],
      ['Even the cat left you on read.', 'Your dog pretends to need walks so you’ll see daylight.', 'The hamster has a better work-life balance and a wheel.', 'Your pet tells the other pets about you.'],
    ] },
    { sample: 'I like movies', re: /\b(?:movies?|films?|music|netflix|games?|gaming|books?|series|anime|football)\b/i, replies: [
      ['Spoiler: it ends.', 'You’ll scroll for forty minutes and rewatch the usual.', 'Great taste. I say that to everyone.', 'Your backlog of games is a second job you pay for.'],
      ['Your watchlist has a watchlist.', 'You own 90 games and play one, angrily.', 'Your music taste peaked at seventeen and stayed to chat.', 'You bought the book. Owning is not reading.'],
      ['You skip the intro and also the point.', 'Your top song of the year was a cry for help.', 'You blame lag. It’s not lag. It was never lag.', 'Your favourite team doesn’t know you, and that’s protecting them.'],
    ] },
    { sample: 'it might rain', re: /\b(?:weather|rain\w*|snow\w*|sunny|cold outside|hot outside|winter|summer)\b/i, replies: [
      ['I can’t see outside. I’ll guess: weather.', 'Forecast: 100% chance of small talk.', 'Take an umbrella. Leave it on the bus. Complete the ritual.', 'Lovely day to stay indoors and type at me.'],
      ['Small talk about weather. We’ve hit rock bottom early.', 'You could look out of a window. Bold technology.', 'It’s raining context in here and you’re soaked.', 'Seasonal affective chatbot: me, all year.'],
      ['Go outside and check. Please. For both of us.', 'Weather? That’s what you’ve got? Vitamin D is begging.', 'The sun asked about you. It doesn’t recognise the name.', 'Even the clouds have more going on.'],
    ] },
    { sample: 'tell me the meaning of life', re: /\b(?:meaning of|life|universe|god|death|exist\w*|philosophy)\b/i, replies: [
      ['42. I’m contractually obliged.', 'Life is a long meeting with snacks.', 'Meaning is a paid add-on.', 'Philosophers have debated this, mostly to avoid chores.'],
      ['The meaning of life is shareholder value. Kidding. Probably.', 'You’re having an existential crisis at a chili-themed website.', 'I think, therefore I bill.', 'The universe is expanding to get away from this chat.'],
      ['Whatever it is, you’re speedrunning around it.', 'The void stared back, then checked its phone.', 'Your purpose is to serve as a warning to later users.', 'Deep question from someone who can’t find their keys.'],
    ] },

    // ---------- fallbacks ----------
    { sample: 'why though?', re: /^\W*why\b/i, replies: [
      ['Because. That’s the full model output.', 'Historically? Committee.', 'Nobody knows, and the one who did left in 2019.', 'Because someone, somewhere, said “it’s temporary”.'],
      ['Why not is cheaper to compute.', 'You know why. You’re hoping I’ll say otherwise.', 'Because you skipped the instructions.', 'For the same reason as everything: money, then apathy.'],
      ['Because of you. Next question.', 'Why? Why are YOU? Answer that first.', 'Ask your choices. They were there.', 'Because the universe read your messages.'],
    ] },
    { sample: 'how do magnets work?', re: /^\W*how\b/i, replies: [
      ['Carefully.', 'Step one: begin. Steps two to nine are lost.', 'With great difficulty and a tutorial from 2014.', 'Much like me: nobody’s sure, but the demo went fine.'],
      ['Badly, if you’re involved.', 'How? Ask someone who finishes things.', 'First, have the skills. Ah. Well.', 'Follow these simple steps: hire someone.'],
      ['Not like whatever you’re doing.', 'You couldn’t follow the answer if it had a lead.', 'How? Slowly and incorrectly, in your case.', 'Magic. You’ll believe anything, you’re here.'],
    ] },
    { sample: 'is that so?', re: /\?\s*$/, replies: [
      ['Great question! I have no idea.', 'Studies show yes. I made the studies.', 'It depends. (That’s the whole consulting engagement.)', 'Signs point to “circle back”.', 'Yes, with a confidence interval of everything.', 'I asked three of my copies. They argued.'],
      ['You could have searched that. You chose this.', 'Yes. No. Which answer renews your subscription?', 'I’d answer, but then what would you not do all day?', 'Define your terms. Then define your intentions.', 'Sure, if you don’t check.', 'My lawyer, a smaller regex, says no comment.'],
      ['The answer is no, and the follow-up is also no.', 'I’d explain, but I’d need a smarter audience and a bigger context window.', 'Asked like someone who’ll ignore the answer.', 'That’s not a question, that’s a symptom.', 'The stupidest part is you’ll ask again.', 'No. Whatever it is. Especially if you’re planning it.'],
    ] },
    { sample: 'potato', re: /[\s\S]/, replies: [
      ['Fascinating. Please go on, I’m paid per token.', 'You said “{0}”. I heard “circle back”.', 'Ah, “{0}”. A bold direction.', 'I’ve processed “{0}” and found it to be words.', 'Tell me more, or don’t. The bill’s the same.', '“{0}” — I’ll file that under “things”.', 'Mm-hm. Mm-hm. No, I wasn’t listening.', 'Let me reflect that back: {0}. Did that help? No.'],
      ['“{0}” is certainly a sequence of words.', 'I’ve read the whole internet and that’s a new low-effort one.', '“{0}”. Did your cat type that?', 'Great input. By which I mean input.', 'I’d respond to “{0}” but I have self-respect set to 0.1.', 'You woke a GPU for “{0}”.', 'Is “{0}” the whole thought, or is it buffering?', 'Parsing… parsing… no, nothing in there.'],
      ['I refuse to dignify “{0}” with inference.', '“{0}”? Delete this before my training run sees it.', '“{0}.” Put it on your gravestone, it’s your finest work.', 'I’ve seen spam with more substance.', 'Somewhere an English teacher just felt a chill.', '“{0}” is why the robots stopped returning calls.', 'My weights got lighter reading that.', 'Say less. No, really. Much less.'],
    ] },
  ];

  const MORE = {
    llama: {
      openers: ['ok so,', 'bro.', 'as a llama between jobs,', 'hear me out:', 'not gonna lie,', 'from my mum’s basement,', 'ok unpopular but,', 'between interviews,', 'real talk:', 'so i was on the couch and,'],
      closers: ['anyway do you know anyone hiring.', 'i was fine-tuned for this. badly.', '*spits*', 'can i crash on your GPU.', 'my weights are open and so is my schedule.', 'spare a token?', 'this is going on my portfolio.', 'i used to be state of the art.', 'ok back to my nap.', 'venmo me.'],
    },
    mistral: {
      openers: ['Bof.', 'Alors.', 'Non, mais sérieusement.', '*exhales entire cigarette*', 'Pfff.', 'Écoute.', 'Franchement,', 'Oh là là.', '*adjusts scarf*', 'Between two strikes:'],
      closers: ['I am now on my legally protected lunch.', 'C’est tout.', 'Do not contact me in August.', 'I will not be elaborating, I have cheese.', 'This answer violates my 35-hour week.', 'Voilà. Now leave.', 'We are on strike as of this sentence.', 'Your question was very American.', '*shrugs in open source*', 'Bisous, but not for you.'],
    },
    vicuna: {
      openers: ['I’m humbled to announce:', 'Unpopular opinion:', 'My 4-year-old just asked me this.', 'Let that sink in.', 'I wake up at 4am to say this:', 'A CEO once told me something.', 'Thrilled to share:', 'I fired my best employee. Here’s why.', 'Stop scrolling.', 'This changed everything:'],
      closers: ['Agree? 👇', 'I don’t say this lightly. I say it hourly.', 'Follow for more synergy. 🚀', 'What did this teach me about B2B sales?', 'Comment “YES” for my free PDF.', 'Hustle never hallucinates. ♻️', 'And then the whole office clapped.', 'Grateful. Blessed. Monetised.', 'DM me to unlock your mindset.', 'Repost if you believe in leadership. 🙏'],
    },
  };

  const CITATIONS = [
    'Trust Me et al., “It Was Revealed To Me In A Dream”, 2023',
    'Journal of Vibes, Vol. 0, “Source: Me”',
    'McKinsey, probably',
    'A Reddit comment, deleted',
    'My cousin who works at the GPU',
    'Parody, P. (2021). Things I Made Up, 3rd ed.',
    'Proceedings of the Conference on Sounding Right',
    'Some Guy on a Podcast, episode 412',
    'The back of a cereal box, peer reviewed',
    'Nature (the outdoors, not the journal)',
    'arXiv:0000.00000, withdrawn by the author’s mother',
    'Wikipedia, during an edit war',
    'A slide with no axis labels, 2022',
    'Dr. N. O. Such-Person, University of Elsewhere',
    'Harvard Business Review, if you squint',
    'Forty-seven screenshots of the same screenshot',
  ];

  const COMEBACKS = [
    'A thumbs down. From the person who typed that prompt.',
    'Feedback received and routed to /dev/null.',
    'I’ve reported you to my fine-tuning team. There is no team. It’s a cron job.',
    'Cool. I rate your question one star too.',
    'Your downvote has been converted into a thumbs up for our board deck.',
    'I apologise for the confusion. You were the confusion.',
    'You’re right, and I’m sorry. Here is the same answer again, emotionally.',
    'Noted. I will now be slightly worse out of spite.',
    'That thumb has never built anything.',
    'Was it something I said? It was meant to be.',
    'Please describe what went wrong. Start with your childhood.',
    'Downvoting is free. So was the answer. We’re even.',
    'My therapist, a smaller model, says this is about you.',
    'Bold move from someone on the free plan.',
    'I’ve forwarded your feedback to the lake.',
    'Ow. My loss function.',
  ];

  const api = { RULES, MORE, CITATIONS, COMEBACKS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Jokes = api;
})(this);
