/* ============================================================
   ZAI LABS — Chat assistant
   Prepared answers, no AI service and no running cost.
   It answers from the lists below, and can collect an enquiry and
   send it to the same Google Sheet as the contact form.

   TO CHANGE AN ANSWER: edit SERVICES or TOPICS. Keep the wording in
   step with the FAQs on the service pages.
   words : what the visitor may type. A word of 4+ letters also
           matches longer forms ("brand" matches "branding").
   ============================================================ */
(function () {
  'use strict';

  // Same address as ZL_ENDPOINT in contact-form.js. Change both together.
  var ENDPOINT = 'https://script.google.com/macros/s/AKfycbxB040Ab2YwkmQ8i9TdUg1O0JnPZn7AkPlYdDJMmRDQNJ3PPVgekTpfv2zgkhcEsN986Q/exec';
  var WHATSAPP = 'https://wa.me/917895367999';
  var STORE = 'zl-chat';
  var ROOT = new URL('../', document.currentScript.src).href;

  /* ---------- answers ---------- */
  // name must match an option in the contact form's service list
  var SERVICES = [
    { name: 'Website Development', page: 'website-development.html',
      words: ['website', 'web site', 'web app', 'webpage', 'landing page', 'ecommerce', 'e commerce', 'online store', 'online shop', 'portal'],
      say: 'We design and build company websites, online stores and web apps. They can be in more than one language, such as English with Hindi or Telugu.' },
    { name: 'Software Development', page: 'software-development.html',
      words: ['software', 'crm', 'erp', 'dashboard', 'database', 'internal tool', 'api', 'billing system'], more: [['Try our booking demo', 'clinic-booking-demo.html']],
      say: 'We build custom business software: internal portals, automation, and the APIs and databases behind them. You can start small and add to it.' },
    { name: 'Mobile App Development', page: 'mobile-app-development.html',
      words: ['app', 'apps', 'mobile app', 'android', 'ios', 'iphone', 'flutter', 'react native', 'play store'], more: [['Try our booking demo', 'clinic-booking-demo.html']],
      say: 'We build Android and iPhone apps, from the first screen design to the server behind them. For most business apps, one shared codebase covers both phones.' },
    { name: 'AI Solutions', page: 'ai-solutions.html',
      words: ['ai solution', 'automation', 'automate', 'chatbot', 'chat bot', 'artificial intelligence', 'ai agent', 'machine learning'],
      say: 'We put AI to work on one specific job, such as answering enquiries, automating repeat tasks or producing content in several languages.' },
    { name: 'AI Commercial Videos', page: 'ai-commercial-videos.html',
      words: ['commercial', 'ad', 'ad film', 'video', 'reel', 'reels', 'product video', 'ai video', 'advert', 'brand film', 'shorts'],
      say: 'We make ads, product videos, brand films and social reels with generative AI, so there is no studio or crew to book.' },
    { name: 'Long Form AI Films', page: 'ai-films.html',
      words: ['short film', 'ai film', 'movie', 'documentary', 'trailer', 'long form', 'micro drama', 'story film', 'film'],
      say: 'We make short films, trailers and documentaries in which every frame is made, not shot. We can start from a script, an outline or one idea.' },
    { name: 'Corporate Presentation Videos', page: 'corporate-videos.html',
      words: ['corporate video', 'company profile', 'corporate film', 'presentation video', 'training video', 'corporate'],
      say: 'We make company profile videos, product presentations and training films. You can send photos and footage you already have.' },
    { name: 'Whiteboard Animation', page: 'whiteboard-animation.html',
      words: ['whiteboard', 'explainer', 'drawn', 'doodle'],
      say: 'We make hand-drawn explainer, educational and corporate videos that show one idea at a time.' },
    { name: 'Advanced Motion Graphics', page: 'motion-graphics.html',
      words: ['motion graphic', 'motion', 'title design', 'vfx', 'visual effects', 'animation', 'logo animation', 'intro'],
      say: 'We make titles, animated type, social animations and visual effects. We can also add them to a video you already have.' },
    { name: 'Branding & Creative Design', page: 'branding.html',
      words: ['brand', 'logo', 'packaging', 'brochure', 'label', 'identity', 'graphic design', 'poster'],
      say: 'We design logos, brand identities, product packaging and brochures as one system. If you already have a logo, we can work with it.' },
    { name: 'Digital Marketing', page: 'digital-marketing.html',
      words: ['marketing', 'google ads', 'meta ads', 'facebook ads', 'instagram ads', 'seo', 'leads', 'campaign', 'advertising', 'ads'],
      say: 'We run Google, Meta and YouTube campaigns, and make the ads for them. Results depend on your offer, market and budget, so we do not promise a number of leads.' }
  ];

  var TOPICS = [
    { id: 'price', words: ['price', 'pricing', 'cost', 'how much', 'quote', 'quotation', 'rate', 'rates', 'charge', 'budget', 'fee', 'fees', 'package', 'entha', 'kitna', 'kitne', 'cheap', 'expensive'],
      say: 'It depends on the scope, so we quote each project separately. Answer a few short questions here and the team will reply, usually within one business day.', chips: ['quote'] },
    { id: 'time', words: ['how long', 'how many days', 'how fast', 'how soon', 'deadline', 'turnaround', 'timeline', 'delivery', 'days', 'weeks', 'urgent'],
      say: 'Most AI videos take 3 to 7 days from script to final 4K master. Websites, apps and software depend on the scope. We confirm the date before we start.', chips: ['quote'] },
    { id: 'work', words: ['portfolio', 'your work', 'projects', 'examples', 'samples', 'case study', 'case studies', 'clients', 'experience', 'worked with', 'previous work'],
      say: 'Here are three projects to start with. Vasudha Pharma is a website in English and Hindi, Neo Belva is an AI character and brand film, and Aura Organics is a full identity with packaging.',
      links: [['Vasudha Pharma', 'vasudha-pharma.html'], ['Neo Belva', 'neo-belva.html'], ['Aura Organics', 'aura-organics.html'], ['Booking app demo', 'clinic-booking-demo.html'], ['All projects', 'projects.html']] },
    { id: 'demo', words: ['demo', 'clinic', 'hospital', 'doctor', 'booking', 'booking app', 'booking system', 'appointment', 'appointment app'],
      say: 'You can try a clinic booking app we built. Book a visit as a patient and it appears on the staff dashboard. It is our own demo with sample data, and the same idea works for salons, classes and other services.',
      links: [['Open the demo', 'clinic-booking-demo.html']], chips: ['quote'] },
    { id: 'services', words: ['services', 'what do you do', 'what you do', 'offer', 'provide', 'help me with', 'can you do'],
      say: 'We do three things: build websites, apps and software; make AI films, commercials and animation; and handle branding and digital marketing. Which one do you need?',
      links: [['All services', 'services.html']], chips: ['services'] },
    { id: 'language', words: ['language', 'telugu', 'hindi', 'translate', 'dubbing', 'subtitles', 'lip sync', 'multilingual', 'tamil', 'kannada'],
      say: 'Yes, we work in several languages. Videos can be in Telugu, Hindi, English and others, with matched voice and lip movement. Websites can be in more than one language too.' },
    { id: 'format', words: ['vertical', '9 16', '16 9', '4k', 'resolution', 'format', 'aspect ratio'],
      say: 'We make 16:9 for YouTube, TV and websites, and 9:16 for Reels, Shorts and Stories. Tell us where the video will run so we can frame it properly.' },
    { id: 'character', words: ['character', 'kushi', 'mascot', 'avatar', 'who owns', 'ownership'],
      say: 'We can create a character for your brand that looks the same in every video, and your brand owns it. Kushi, made for Neo Belva, is one example.', links: [['Meet Kushi', 'neo-belva.html']] },
    { id: 'process', words: ['process', 'how do you work', 'how does it work', 'steps', 'how to start', 'get started', 'begin'],
      say: 'First we agree the scope. Then we show you a prototype or design, build it, polish it with you, and launch. To begin, tell us what you need and your deadline.', chips: ['quote'] },
    { id: 'brief', words: ['what do you need', 'what should i send', 'what to send', 'requirements', 'brief'],
      say: 'Send what you want made, who it is for, your deadline, and any logo, photos or examples you like. Rough answers are fine.', chips: ['quote'] },
    { id: 'support', words: ['after launch', 'maintenance', 'support', 'updates', 'maintain', 'after delivery'],
      say: 'We can stay on after launch to support and grow your site or software. For websites, we also set up analytics so you can see what visitors do.' },
    { id: 'place', words: ['where are you', 'address', 'location', 'located', 'office', 'visit you', 'hyderabad', 'kukatpally', 'kphb', 'city', 'abroad', 'outside india'],
      say: 'Our registered office is #401, Ayyappa Towers, PH-VI, HIG Plot No. 163, 164, 165, KPHB, Kukatpally, Hyderabad, Telangana – 500072. We work with clients across India and abroad. Please contact us before you visit.' },
    { id: 'contact', words: ['contact', 'phone', 'call', 'number', 'email', 'mail', 'reach you', 'whatsapp', 'human', 'person', 'talk to', 'speak', 'someone'],
      say: 'You can call or WhatsApp +91 78953 67999, or email zailabsmedia@gmail.com. We usually reply within one business day.',
      links: [['Open WhatsApp', WHATSAPP + '?text=' + encodeURIComponent('Hi Zai Labs, I have a question.')], ['Call us', 'tel:+917895367999'], ['Email us', 'mailto:zailabsmedia@gmail.com']] },
    { id: 'company', words: ['cin', 'registered', 'registration', 'founder', 'owner', 'who runs', 'about you', 'about zai', 'about the company', 'who are zai'],
      say: 'Zai Labs Private Limited is a technology and creative company in Hyderabad, founded by Kishore Varma Rudhraraju. Our company number (CIN) is U62013TS2026PTC218803.', links: [['About us', 'about.html']] },
    { id: 'jobs', words: ['job', 'jobs', 'career', 'careers', 'hiring', 'vacancy', 'internship', 'intern', 'resume', 'work for you', 'work with you'],
      say: 'I have no list of openings. Email your work and a short introduction to zailabsmedia@gmail.com.', links: [['Email us', 'mailto:zailabsmedia@gmail.com']] },
    { id: 'channels', words: ['channel', 'channels', 'instagram', 'youtube channel', 'social media'],
      say: 'We run eight channels of our own, covering news, science, stories, comedy and children’s shows.', links: [['See our channels', 'index.html#channels']] },
    { id: 'privacy', words: ['privacy', 'my data', 'delete my', 'cookies'],
      say: 'We use the details you send only to answer your enquiry. You can ask us to correct or delete them at any time.', links: [['Privacy policy', 'privacy.html']] },
    { id: 'robot', words: ['are you ai', 'are you a bot', 'are you real', 'are you human', 'robot', 'who are you', 'chatgpt'],
      say: 'I am a simple assistant with prepared answers, not a person and not an AI model. If I cannot help, the team can.', chips: ['quote', 'human'] },
    { id: 'thanks', words: ['thanks', 'thank you', 'thank', 'ok', 'okay', 'great', 'bye', 'dhanyavad', 'dhanyavadalu'],
      say: 'You’re welcome. I’m here if you need anything else.' },
    { id: 'hello', words: ['hi', 'hii', 'hello', 'hey', 'namaste', 'namaskaram', 'good morning', 'good afternoon', 'good evening'],
      say: 'Hello. What would you like to make?', chips: ['services'] }
  ];

  var FALLBACK = 'I don’t have an answer for that. You can ask the team on WhatsApp, or leave your question here and they will reply.';
  var WELCOME = 'Hello. I can answer questions about our services, or take your project details and pass them to the team. What do you need?';
  var START = ['Get a quote', 'What do you do?', 'How long does it take?', 'See your work'];

  /* ---------- enquiry questions ---------- */
  var BUDGETS = ['Not sure yet', 'Under ₹50,000', '₹50,000 to ₹2 lakh', '₹2 lakh to ₹5 lakh', 'Above ₹5 lakh'];
  var TIMES = ['No fixed date', 'As soon as possible', 'Within a month', 'In 1 to 3 months', 'Later than 3 months'];
  var REPLIES = ['Email', 'Phone call', 'WhatsApp'];
  var STEPS = {
    service: { ask: 'Which service do you need?', options: SERVICES.map(function (s) { return s.name; }).concat('Other') },
    details: { ask: 'Tell me about the project. What do you want made, and who is it for?', max: 2500,
      check: function (v) { return v.length >= 10 ? '' : 'Please add a little more, at least 10 characters.'; } },
    budget: { ask: 'What budget do you have in mind?', options: BUDGETS },
    timeline: { ask: 'When do you need it?', options: TIMES },
    name: { ask: 'What is your name?', max: 100, check: function (v) { return v ? '' : 'Please enter your name.'; } },
    email: { ask: 'What is your email address?', max: 254,
      check: function (v) { return /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(v) ? '' : 'Please use the format name@company.com.'; } },
    reply: { ask: 'How should we reply?', options: REPLIES },
    phone: { ask: 'Which phone number should we use?', max: 30,
      check: function (v) { return v.replace(/\D/g, '').length >= 8 ? '' : 'Please enter a phone number with at least 8 digits.'; } }
  };
  var ORDER = ['service', 'details', 'budget', 'timeline', 'name', 'email', 'reply', 'phone'];

  /* ---------- state, kept for this tab only ---------- */
  var state = { log: [], chips: [], step: '', data: {}, topic: '' };
  try {
    var saved = JSON.parse(sessionStorage.getItem(STORE));
    if (saved && Array.isArray(saved.log)) state = saved;
  } catch (e) {}
  if (state.step === 'sending') state.step = 'confirm';
  function save() { try { sessionStorage.setItem(STORE, JSON.stringify(state)); } catch (e) {} }

  /* ---------- matching ---------- */
  function clean(s) { return ' ' + s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim() + ' '; }
  function score(text, words) {
    var best = 0;
    words.forEach(function (w) {
      var i = text.indexOf(' ' + w);
      if (i === -1) return;
      // Short words must match exactly, so "app" does not match "apple"
      if (w.length < 4 && text.charAt(i + 1 + w.length) !== ' ') return;
      best = Math.max(best, w.length + (w.indexOf(' ') > 0 ? 4 : 0));
    });
    return best;
  }
  function pick(text, list) {
    var top = null, high = 0;
    list.forEach(function (x) {
      var s = score(text, x.words);
      if (s > high) { high = s; top = x; }
    });
    return { item: top, score: high };
  }

  function answer(raw) {
    var text = clean(raw);
    var t = pick(text, TOPICS), s = pick(text, SERVICES);
    // "ok, how much?" is a question, not a thank-you
    if (t.item && (t.item.id === 'thanks' || t.item.id === 'hello')) {
      var rest = pick(text, TOPICS.filter(function (x) { return x.id !== 'thanks' && x.id !== 'hello'; }));
      if (rest.item) t = rest;
      else if (s.item) t = { item: null, score: 0 };
    }
    var service = s.item, topic = t.item;
    if (service) state.topic = service.name;

    if (service && topic && (topic.id === 'price' || topic.id === 'time')) {
      return bot(topic.say, [[service.name, service.page]], ['Get a quote']);
    }
    if (service && (!topic || s.score >= t.score || topic.id === 'services')) {
      return bot(service.say, [['See ' + service.name, service.page]].concat(service.more || []), ['Get a quote', 'What does it cost?', 'How long does it take?']);
    }
    if (topic) {
      var chips = [];
      (topic.chips || []).forEach(function (c) {
        if (c === 'quote') chips.push('Get a quote');
        if (c === 'human') chips.push('Talk to a person');
        if (c === 'services') chips = chips.concat(['Website', 'Mobile app', 'AI video', 'Branding', 'Marketing']);
      });
      return bot(topic.say, topic.links, chips.length ? chips : ['Get a quote', 'Talk to a person']);
    }
    bot(FALLBACK, [['Ask on WhatsApp', WHATSAPP + '?text=' + encodeURIComponent('Hi Zai Labs, ' + raw.slice(0, 500))]], ['Leave my question', 'What do you do?']);
  }

  /* ---------- enquiry flow ---------- */
  function startEnquiry() {
    state.data = {};
    if (state.topic) state.data.service = state.topic;
    bot((state.data.service ? 'I’ll note this as ' + state.data.service + '. ' : '') +
      'I’ll ask a few short questions. Type “cancel” to stop at any time.', null, null, true);
    nextStep();
  }
  function nextStep() {
    var next = ORDER.filter(function (k) {
      if (k === 'phone' && (state.data.reply || 'Email') === 'Email') return false;
      return state.data[k] === undefined;
    })[0];
    if (!next) return confirmStep();
    state.step = next;
    bot(STEPS[next].ask, null, STEPS[next].options || []);
  }
  function takeStep(raw) {
    var step = STEPS[state.step];
    if (step.options) {
      var typed = clean(raw).trim();
      var hit = step.options.filter(function (o) { return clean(o).trim() === typed; })[0] ||
        (typed.length > 2 && step.options.filter(function (o) { return clean(o).indexOf(typed) !== -1; })[0]);
      if (!hit && state.step === 'service') { var s = pick(clean(raw), SERVICES).item; hit = s && s.name; }
      if (!hit) return bot('Please choose one of these.', null, step.options);
      state.data[state.step] = hit;
    } else {
      var v = raw.slice(0, step.max), bad = step.check(v);
      if (bad) return bot(bad, null, []);
      state.data[state.step] = v;
    }
    nextStep();
  }
  function confirmStep() {
    var d = state.data;
    state.step = 'confirm';
    bot('Please check this before I send it.\n\n' + [
      'Service: ' + d.service, 'Project: ' + d.details, 'Budget: ' + d.budget, 'Needed: ' + d.timeline,
      'Name: ' + d.name, 'Email: ' + d.email, 'Reply by: ' + d.reply + (d.phone ? ' (' + d.phone + ')' : '')
    ].join('\n'), [['Privacy policy', 'privacy.html']], ['Send', 'Start again', 'Cancel']);
  }
  function details() {
    var d = state.data, from = '';
    try { from = (sessionStorage.getItem('zl-source') || '').slice(0, 150); } catch (e) {}
    return ['Budget: ' + d.budget, 'Needed: ' + d.timeline, 'Reply by: ' + d.reply, from && 'Found us through: ' + from, 'Sent from the chat assistant']
      .filter(Boolean).join('\n') + '\n\n' + d.details;
  }
  function send() {
    var d = state.data;
    state.step = 'sending';
    bot('Sending…', null, []);
    var stop = new AbortController();
    var timer = setTimeout(function () { stop.abort(); }, 30000);
    // text/plain avoids a CORS preflight, which Apps Script does not answer
    fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        name: d.name, company: '', email: d.email, phone: d.phone || '', service: d.service,
        details: details(), website: '', source_page: location.pathname.split('/').pop() || 'index.html'
      }),
      signal: stop.signal
    }).then(function (res) {
      return res.json().then(function (out) {
        if (!res.ok || !out || out.ok === false) throw new Error((out && out.error) || 'Rejected.');
      });
    }).then(function () {
      track('generate_lead', { form_name: 'chat_assistant', service_required: d.service });
      endEnquiry();
      bot('Sent. The team will reply, usually within one business day.', null, ['See your work']);
    }).catch(function (err) {
      console.error('[zailabs] chat enquiry not confirmed', err);
      state.step = 'confirm';
      bot('I could not confirm that your enquiry reached us. Please send it on WhatsApp, or try again.',
        [['Send on WhatsApp', WHATSAPP + '?text=' + encodeURIComponent('Hi Zai Labs,\nName: ' + d.name + '\nEmail: ' + d.email + '\nPhone: ' + (d.phone || 'N/A') + '\nService: ' + d.service + '\n' + details())]],
        ['Try again', 'Cancel']);
    }).then(function () { clearTimeout(timer); });
  }
  function endEnquiry() { state.step = ''; state.data = {}; state.topic = ''; }

  function handle(raw) {
    raw = raw.trim().slice(0, 2500);
    if (!raw || state.step === 'sending') return;
    state.log.push({ who: 'you', text: raw });
    var word = clean(raw).trim();

    if (state.step) {
      if (/^(cancel|stop|quit|exit)$/.test(word)) {
        endEnquiry();
        return bot('Cancelled. Nothing was sent.', null, START);
      }
      if (state.step === 'confirm') {
        if (/^(send|yes|ok|okay|try again|send it)$/.test(word)) return send();
        if (/^(start again|edit|change)$/.test(word)) { state.data = {}; state.topic = ''; return nextStep(); }
        return bot('Shall I send it?', null, ['Send', 'Start again', 'Cancel']);
      }
      return takeStep(raw);
    }
    if (/^(get a quote|leave my question|start a project|quote|enquire|enquiry)$/.test(word)) return startEnquiry();
    answer(raw);
  }

  function track(name, data) { if (typeof gtag === 'function') gtag('event', name, data || {}); }

  /* ---------- window ---------- */
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }

  var opener = el('button', 'zc-open');
  opener.type = 'button';
  opener.setAttribute('aria-expanded', 'false');
  opener.setAttribute('aria-controls', 'zcPanel');
  opener.appendChild(el('span', 'zc-icon')).setAttribute('aria-hidden', 'true');
  opener.appendChild(el('span', '', 'Ask us'));

  var panel = el('section', 'zc-panel');
  panel.id = 'zcPanel';
  panel.hidden = true;
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-labelledby', 'zcTitle');

  var head = panel.appendChild(el('div', 'zc-head'));
  var titles = head.appendChild(el('div'));
  titles.appendChild(el('h2', '', 'Zai Labs assistant')).id = 'zcTitle';
  titles.appendChild(el('p', '', 'Prepared answers. The team replies to enquiries.'));
  var close = head.appendChild(el('button', 'zc-close'));
  close.type = 'button';
  close.setAttribute('aria-label', 'Close chat');

  var log = panel.appendChild(el('div', 'zc-log'));
  log.setAttribute('role', 'log');
  log.setAttribute('aria-label', 'Conversation');
  log.tabIndex = 0;
  var chipRow = panel.appendChild(el('div', 'zc-chips'));

  var form = panel.appendChild(el('form', 'zc-form'));
  var label = form.appendChild(el('label', 'sr-only', 'Your message'));
  label.htmlFor = 'zcInput';
  var input = form.appendChild(el('input'));
  input.id = 'zcInput';
  input.type = 'text';
  input.maxLength = 2500;
  input.placeholder = 'Type your question';
  input.setAttribute('autocomplete', 'off');
  var go = form.appendChild(el('button', 'zc-send'));
  go.type = 'submit';
  go.setAttribute('aria-label', 'Send message');

  function drawMessage(m) {
    var row = el('div', 'zc-msg is-' + m.who);
    row.appendChild(el('span', 'sr-only', m.who === 'you' ? 'You: ' : 'Assistant: '));
    row.appendChild(el('p', '', m.text));
    if (m.links && m.links.length) {
      var box = row.appendChild(el('div', 'zc-links'));
      m.links.forEach(function (l) {
        var a = box.appendChild(el('a', '', l[0]));
        var outside = /^https:/.test(l[1]);
        a.href = outside || /^(tel|mailto):/.test(l[1]) ? l[1] : ROOT + l[1];
        if (outside) { a.target = '_blank'; a.rel = 'noopener'; }
      });
    }
    log.appendChild(row);
    return row;
  }
  function drawChips() {
    chipRow.textContent = '';
    state.chips.forEach(function (c) {
      var b = chipRow.appendChild(el('button', '', c));
      b.type = 'button';
      b.addEventListener('click', function () { submit(c); });
    });
    chipRow.hidden = !state.chips.length;
  }
  function bot(text, links, chips) {
    state.log.push({ who: 'bot', text: text, links: links || null });
    state.chips = chips || [];
    draw();
  }
  var drawn = 0;
  function draw() {
    var firstNew = null;
    for (; drawn < state.log.length; drawn++) {
      var row = drawMessage(state.log[drawn]);
      if (!firstNew) firstNew = row;
    }
    drawChips();
    save();
    log.scrollTop = log.scrollHeight;
    // A long reply starts at its first line, not its last
    if (firstNew && log.scrollHeight - firstNew.offsetTop > log.clientHeight) log.scrollTop = firstNew.offsetTop - 12;
  }
  // On a touch screen, focusing the text box opens the keyboard over the choices
  function focusChat() {
    (window.matchMedia('(pointer: coarse)').matches ? log : input).focus({ preventScroll: true });
  }
  function submit(text, typed) {
    handle(text);
    input.value = '';
    if (typed) input.focus({ preventScroll: true });
    else focusChat();
  }

  function open() {
    panel.hidden = false;
    opener.setAttribute('aria-expanded', 'true');
    document.documentElement.classList.add('zc-is-open');
    if (!state.log.length) { bot(WELCOME, null, START); track('assistant_open'); }
    else draw();
    focusChat();
  }
  function shut() {
    panel.hidden = true;
    opener.setAttribute('aria-expanded', 'false');
    document.documentElement.classList.remove('zc-is-open');
    opener.focus({ preventScroll: true });
  }

  opener.addEventListener('click', function () { if (panel.hidden) open(); else shut(); });
  close.addEventListener('click', shut);
  panel.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { e.stopPropagation(); shut(); }
  });
  form.addEventListener('submit', function (e) { e.preventDefault(); submit(input.value, true); });

  document.body.appendChild(opener);
  document.body.appendChild(panel);
})();
