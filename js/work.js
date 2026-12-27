/* Zai Labs — project pages and the video player
   ---------------------------------------------------------------
   TO ADD A FILM: add one object to the films array of a project below.
   TO ADD A PROJECT: add a new key to ZL_PROJECTS and point a card at
   project.html?p=<that key>

   video : youtu.be link or the 11-character YouTube ID.
           Bunny / Vimeo / .mp4 URLs also work.
   thumb : 'assets/name.jpg' — leave blank to pull the still from YouTube.
   vert  : true for 9:16 films shot on a phone.
*/

/* The homepage showreel. Paste the link here when it is up and the hero
   button becomes playable on its own. */
var ZL_REEL = {
  video: '',
  meta: '2026 showreel · 1 min 40 sec'
};
var VASUDHA_CASE = {
  client: 'Vasudha Pharma Chem Limited',
  badge: 'Corporate Website',
  live: false,     // opens our copy, not the client's own address
  theme: 'sky',
  displayUrl: 'saikrishna-bethamcharla.github.io/vasudhapharma-green',
  tags: ['Global API & CDMO Flagship', 'Bilingual Engine (EN & HI)', 'Hyderabad, India', 'Statutory & ESG Hub'],
  period: 'Global API & CDMO Pharmaceutical Manufacturer · Hyderabad, India',
  channels: 'Enterprise Corporate Portal · Bilingual (English & Hindi) · ESG & Regulatory Compliance',
  summary: 'Engineered a comprehensive corporate flagship portal for a pharmaceutical manufacturer in Hyderabad. The platform delivers an enterprise digital experience with bilingual architecture (English and Hindi), specialized facility showcases across 5+ manufacturing units, detailed product classification (APIs, Intermediates, CMO/CDMO, Pellets), and an investor/governance documentation hub with integrated ESG sustainability reporting.',
  features: [
    {
      icon: 'globe',
      tag: 'Localization',
      title: 'Bilingual English & Hindi Engine',
      desc: 'Full multi-language architecture allowing seamless toggling between English and Hindi across corporate pages, statutory disclosures, and global API portfolios.'
    },
    {
      icon: 'building',
      tag: 'Interactive Tour',
      title: 'Multi-Unit Infrastructure Explorer',
      desc: 'High-definition digital showcase of 5+ manufacturing plants, cleanroom processing suites, and aerial complex perspectives with interactive galleries.'
    },
    {
      icon: 'layers',
      tag: 'Catalog Architecture',
      title: 'Therapeutic & Chemical Classification',
      desc: 'Structured repository for APIs, Intermediates, Pellets, and CMO/CDMO capabilities indexed by therapeutic category and international pharmacopeia standards.'
    },
    {
      icon: 'users',
      tag: 'Careers & Talent',
      title: 'Talent Acquisition & Life at Vasudha',
      desc: 'Integrated recruitment portal with departmental openings, employee culture narratives, and direct applicant resume submission pipelines.'
    },
    {
      icon: 'shield',
      tag: 'Governance & Compliance',
      title: 'Statutory Reporting & ESG Hub',
      desc: 'Integrated compliance center with instant PDF access to secretarial audit reports, vigil whistleblowing mechanisms, and official ESG publications.'
    }
  ],
  hero: { img: 'assets/vasudha-preview.webp', caption: 'Vasudha Pharma — Enterprise Corporate Flagship Portal' },
  link: 'https://saikrishna-bethamcharla.github.io/vasudhapharma-green/',
  linkText: 'Open the Website',
  hidePrimaryBtn: true,
  secondaryLink: 'https://wa.me/917895367999?text=' + encodeURIComponent('Hi Zai Labs, I saw the Vasudha Pharma website you built and I would like to enquire about a similar enterprise portal for my company.'),
  secondaryLinkText: 'Enquire for Similar Website',
  tertiaryLink: 'assets/vasudha-sustainability-report-2024-25.pdf',
  tertiaryLinkText: 'Sustainability Report'
};

var PRANIC_CASE = {
  client: 'Pranic Healing — AP & Telangana Chapter',
  badge: 'Spiritual Foundation Headquarters',
  theme: 'orange',
  displayUrl: 'pranichealingaptelangana.com',
  tags: ['Affiliated with World Pranic Healing Foundation', 'GMCKS Certified', 'AP & Telangana Chapter'],
  period: 'Spiritual Foundation & Energy Healing Center · GMCKS',
  channels: 'Interactive Web Portal · Live Meditation Booking · Multi-Language (English & Telugu)',
  summary: 'Designed and built the digital headquarters for the AP & Telangana Chapter of Pranic Healing (affiliated with World Pranic Healing Foundation & Institute for Inner Studies). The portal bridges spiritual serenity with interactive engineering — featuring a custom dynamic energy aura canvas, recurring 8:40 PM live meditation sessions with direct 1-tap WhatsApp RSVP booking, comprehensive course curriculum guides, and regional center locators.',
  features: [
    {
      icon: 'sparkles',
      tag: 'Interactive Canvas',
      title: 'Dynamic Energy Aura Visualizer',
      desc: 'Custom HTML5 canvas particle simulation illustrating subtle human pranic energy fields, chakra flow, and vitality with responsive particle physics.'
    },
    {
      icon: 'message',
      tag: 'Instant RSVP',
      title: '1-Tap WhatsApp Registration Engine',
      desc: 'Frictionless one-tap booking workflow connecting seekers directly to regional coordinators via WhatsApp API for tri-weekly live Twin Hearts meditations.'
    },
    {
      icon: 'clock',
      tag: 'Live Schedule',
      title: 'Recurring 8:40 PM Session Hub',
      desc: 'Live meditation schedule hub featuring recurring online session timers, regional center locators, and dual-language calendars in English and Telugu.'
    },
    {
      icon: 'compass',
      tag: 'Curriculum Guide',
      title: 'Modular GMCKS Course Directory',
      desc: 'Comprehensive step-by-step curriculum guiding seekers through Basic & Advanced Pranic Healing, Psychotherapy, Crystal Healing, and Arhatic Yoga.'
    },
    {
      icon: 'book',
      tag: 'Digital Library',
      title: 'Sacred Books & Audio Disc Library',
      desc: 'Digital library showcasing Grand Master Choa Kok Sui’s sacred literature and meditation audio discs with direct chapter order inquiries.'
    }
  ],
  hero: { img: 'assets/pranic-preview.webp', caption: 'Pranic Healing — Sacred Energy Mandala & Portal Visuals' },
  link: 'https://www.pranichealingaptelangana.com/',
  linkText: 'Visit Official Website',
  hidePrimaryBtn: true,
  secondaryLink: 'https://wa.me/917895367999?text=' + encodeURIComponent('Hi Zai Labs, I saw the Pranic Healing website and want to build a similar portal.'),
  secondaryLinkText: 'Enquire for Similar Website',
  tertiaryLink: 'https://wa.me/917895367999?text=' + encodeURIComponent('Atma Namaste! I would like to join the Twin Hearts Meditation at 8:40 PM. Please send me the details.'),
  tertiaryLinkText: 'Join 8:40 PM Meditation'
};

var RASHMI_CASE = {
  client: 'Rashmi Katari — Virupaksha Niramayata',
  badge: 'Holistic Wellness & Sanctuary Platform',
  theme: 'orange',
  displayUrl: 'virupakshawellness.com',
  tags: ['Holistic Health & Nature Cure', 'Five Elements Sanctuary', 'Doctor of Naturopathy', 'React & Lenis Momentum'],
  period: 'Holistic Health & Naturopathy Sanctuary · Global',
  channels: 'Bespoke Web Platform · Living Landscape Motion · Five Elements Architecture',
  summary: 'Built a wellness website for Dr. Rashmi Katari (Doctor of Naturopathy) and Virupaksha Niramayata. Built with React 19 and Lenis momentum scrolling, the platform bridges holistic health, conscious parenting, and natural farming through kinetic masked reveals, an interactive Five Elements exploration journey, and an ambient living night-sky landscape canvas with starlight and campfire physics.',
  features: [
    {
      icon: 'sparkles',
      tag: 'Living Art',
      title: 'Ambient Living Landscape & Canvas',
      desc: 'Atmospheric starlight canvas with realistic night lake reflections, 45 twinkling CSS stars, drifting clouds, flying birds, and gentle campfire physics.'
    },
    {
      icon: 'layers',
      tag: 'Motion Architecture',
      title: 'Lenis Momentum & Kinetic Reveals',
      desc: 'Silky smooth momentum scrolling powered by Lenis combined with robust one-time latching scroll reveals and kinetic masked editorial typography.'
    },
    {
      icon: 'compass',
      tag: 'Core Pillars',
      title: 'Four Paths into Sacred Presence',
      desc: 'Deep modular narrative architecture detailing Energy, Emotional integration, Meditation/Mind stillness, and Conscious Parenting.'
    },
    {
      icon: 'globe',
      tag: 'Holistic Philosophy',
      title: 'The Five Elements Editorial Journey',
      desc: 'Interactive guided journey exploring Earth, Water, Fire, Air, and Space as interconnected foundations of natural health and emotional balance.'
    },
    {
      icon: 'building',
      tag: 'Sacred Land',
      title: 'Sanctuary Vision & Monthly Annadhanam',
      desc: 'Dedicated foundation portal supporting the natural food forest, sacred sanctuary land, and monthly Ashtami free food service (Annadhanam).'
    }
  ],
  hero: { img: 'assets/rashmi-landscape.webp', caption: 'Virupaksha Niramayata — Ambient Sanctuary & Sacred Landscape' },
  link: 'https://virupakshawellness.com/',
  linkText: 'Visit Live Website',
  hidePrimaryBtn: true,
  secondaryLink: 'https://wa.me/917895367999?text=' + encodeURIComponent('Hi Zai Labs, I saw the Rashmi Katari / Virupaksha Niramayata website you built and I would like to enquire about a similar platform for my wellness practice.'),
  secondaryLinkText: 'Enquire for Similar Website',
  tertiaryLink: 'https://virupakshawellness.com/',
  tertiaryLinkText: 'Begin a Conversation'
};

// Two Aura files are named after the wrong pack: aura-nila.webp shows Vana and
// aura-vana.webp shows Kesh. aura-kesh.webp is the logo.
var AURA_CASE = {
  client: 'Aura Organics',
  badge: 'Botanical Luxury Wellness',
  period: 'Premium botanical wellness · India',
  channels: 'Logo · Brand identity · Product packaging',
  summary: '"Nature, refined." A botanical wellness line built to sit beside premium international skincare while keeping a subtle Indian identity — deep green and gold on warm ivory, a lotus mark, and a five-product range named in Sanskrit-rooted words.',
  moreLabel: 'View the full identity & packaging suite',
  hero: { img: 'assets/aura-campaign-poster.webp', caption: 'Aura Organics — Botanical Luxury Brand Suite' },
  groups: [
    {
      title: 'Product packaging',
      note: 'Five products, one shelf language',
      items: [
        { img: 'assets/aura-kaya.webp', caption: 'Kaya — Turmeric + Saffron Face Serum' },
        { img: 'assets/aura-nila-shoot-1.webp', caption: 'Nila — Blue Lotus + Rose Facial Oil' },
        { img: 'assets/aura-amara.webp', caption: 'Amara — Sandalwood + Vetiver Body Oil' },
        { img: 'assets/aura-nila.webp', caption: 'Vana — Neem + Green Tea Body Wash' },
        { img: 'assets/aura-vana.webp', caption: 'Kesh — Amla + Bhringraj Hair Oil' }
      ]
    },
    {
      title: 'Campaign',
      note: '"The Art of Botanical Refinement"',
      items: [
        { img: 'assets/aura-campaign-poster.webp', caption: 'Campaign poster' }
      ]
    },
    {
      title: 'Product photography',
      note: 'Studio shots for retail and social',
      items: [
        { img: 'assets/aura-nila-shoot-1.webp', caption: 'Nila — product photoshoot' },
        { img: 'assets/aura-nila-shoot-2.webp', caption: 'Nila — product photoshoot' }
      ]
    }
  ]
};

var MARKETING_CASE = {
  client: 'Regional Entertainment & Media Network',
  badge: 'Performance & Paid Growth Campaign',
  theme: 'sky',
  isSite: false,   // a campaign, not a website: no address bar link or LIVE label
  displayUrl: 'Campaign report',
  tags: [
    'Performance Marketing',
    'Meta Ads (Instagram & FB)',
    'Google Ads (YouTube Video)',
    'Click-to-Message Funnels',
    'A/B Creative Variant Matrix',
    'CAC Optimization'
  ],
  period: 'High-Conversion Paid Acquisition Sprint · 4-Week Campaign Window',
  channels: 'Meta Click-to-Message Funnels · YouTube In-Stream Discovery · Dynamic Creative Optimization',
  summary: 'Engineered and executed an outcome-driven performance marketing campaign for a high-growth regional entertainment network. Shifting away from vanity impressions, the media architecture was weighted to high-intent click-to-message Meta ad funnels paired with YouTube video discovery. Creative assets were produced in multiple hook/CTA variants and dynamically rotated against real-time conversion telemetry — driving over 900 direct customer conversations, 20,000+ engaged video views, and reducing blended customer acquisition cost by 42% in under 4 weeks.',
  capabilitiesBadge: 'CAMPAIGN CAPABILITIES',
  capabilitiesTitle: 'Media Architecture & Growth Engine',
  capabilitiesSub: 'Engineered acquisition funnels, rapid creative testing, and transparent attribution models designed for verifiable ROI.',
  features: [
    {
      icon: 'message',
      tag: 'Direct Conversion',
      title: 'Click-to-Message Acquisition Funnels',
      desc: 'High-intent Instagram & Facebook ad sets directing warm prospects straight into 1-on-1 messaging conversations for rapid qualification and frictionless lead capture.'
    },
    {
      icon: 'sparkles',
      tag: 'Brand Discovery',
      title: 'YouTube In-Stream Video Lift',
      desc: 'Cinematic, hook-optimized short video creatives designed for high viewer retention, building deep awareness and priming high-converting retargeting pools.'
    },
    {
      icon: 'layers',
      tag: 'Creative Iteration',
      title: 'Dynamic A/B Variant Testing',
      desc: 'Rapid weekly iteration of headline hooks, visual thumbnails, and call-to-actions, shifting media budget in real time to the lowest cost-per-conversation variants.'
    },
    {
      icon: 'compass',
      tag: 'Precision Targeting',
      title: 'Audience Segmentation & Lookalikes',
      desc: 'Granular regional audience modeling, engagement exclusions, and custom demographic clustering to maximize return on ad spend (ROAS).'
    },
    {
      icon: 'globe',
      tag: 'Performance Analytics',
      title: 'Full-Funnel Telemetry & Attribution',
      desc: 'Transparent real-time attribution tracking cost-per-conversation, watch-through rates, and message completion velocity across all live ad sets.'
    }
  ],
  hero: {
    img: 'assets/digital-marketing-preview.webp',
    caption: 'Performance Marketing Intelligence — Funnel Velocity & Channel Attribution'
  },
  metrics: [
    { v: '900+', l: 'Direct Message Leads', sub: 'Qualified 1-on-1 customer conversations' },
    { v: '20,450', l: 'Engaged Video Views', sub: '72% audience retention rate' },
    { v: '4 Weeks', l: 'Campaign Sprint', sub: 'From creative deploy to target outcome' },
    { v: '42%', l: 'CAC Reduction', sub: 'Significantly lower cost per acquisition' }
  ],
  link: 'https://wa.me/917895367999?text=' + encodeURIComponent('Hi Zai Labs, I saw your Digital Marketing case study and want to discuss paid performance campaigns for my business.'),
  linkText: 'Scale Your Campaign With Us',
  hidePrimaryBtn: false,
  secondaryLink: 'https://wa.me/917895367999?text=' + encodeURIComponent('Hi Zai Labs, I saw your Digital Marketing case study and want to discuss paid performance campaigns for my business.'),
  secondaryLinkText: 'Scale Your Campaign With Us',
  tertiaryLink: 'contact.html',
  tertiaryLinkText: 'Schedule Strategy Call'
};

var ZL_PROJECTS = {
  'ai-films': {
    label: 'AI · Films',
    title: 'Neural Narratives',
    blurb: 'Long form work where the whole film is authored — story, frame and finish — rather than shot.',
    films: [
      {
        title: 'Grandmaster Choa Kok Sui',
        desc: 'A life told frame by frame. The entire documentary is drawn in pencil on paper, then brought to motion — no footage, no stock, one continuous hand.',
        meta: 'Documentary · 3 min 40 sec',
        video: 'https://youtu.be/v4IFsHmIQDE',
        thumb: '',
        vert: false
      },
      {
        title: 'Odyssey',
        desc: 'The epic condensed into a short. The voyage rebuilt shot for shot with generative tools — sea, storm and homecoming staged entirely in AI.',
        meta: 'AI short film',
        video: 'https://youtu.be/pEAK2S4oGME',
        thumb: '',
        vert: false
      }
    ]
  },

  'orbit-campaign': {
    label: 'Marketing · Video',
    title: 'Orbit Campaign',
    blurb: 'Commercial and corporate work — campuses, equipment, travel and everyday products, cut for the screens people actually watch.',
    films: [
      {
        title: 'School Promotional Film',
        desc: 'A campus seen the way students remember it. Built on long lenses and montage — classrooms, corridors, playing fields cut to rhythm rather than narration.',
        meta: 'Promotional film',
        video: 'https://youtu.be/yajmIsC6Pno',
        thumb: '',
        vert: false
      },
      {
        title: 'Char Dham Yatra',
        desc: 'A cinematic invitation to the Char Dham Yatra. Temples, mountain roads and the pilgrimage between them, graded warm and edited as one continuous journey.',
        meta: 'Travel commercial · Char Dham Yatra',
        video: 'https://youtu.be/q_vyKUlcIUA',
        thumb: '',
        vert: false
      },
      {
        title: 'Godavari Ghee',
        desc: 'Product-first advertising. Texture, pour and steam held long enough to be felt, with the pack landing clean at the end.',
        meta: 'Product commercial · Godavari',
        video: 'https://youtu.be/jTgPh0sl-Dk',
        thumb: '',
        vert: false
      }
    ]
  },


  'neo-belva': {
    label: 'AI Promotional Reels · Healthcare Awareness',
    title: 'Neo Belva Child Development Centre',
    blurb: 'AI-generated promotional reels and awareness campaigns crafted for Neo Belva, an integrated pediatric child development and therapy centre in Kondapur, Hyderabad.',
    films: [
      {
        title: 'Neo Belva Introduction — Meet Kushi',
        desc: 'Features Kushi, an original photorealistic AI toddler character created by Zai Labs. Kushi introduces Neo Belva, explains that the channel shares vital guidance on child development milestones, introduces speech therapy, occupational therapy, behavioural therapy, and sensory integration, addresses parents\' concerns, and encourages parents to follow for expert advice.',
        meta: 'AI Brand Character & Promotional Reel · 9:16 Reels · Neo Belva',
        video: 'https://youtube.com/shorts/gEVCZi4RzRE',
        thumb: '',
        vert: true
      }
    ]
  },

  'abacus-campus': {
    label: 'Promotional Film · Mental Arithmetic & Cognitive Education',
    title: 'Abacus Campus — Brain Gym',
    blurb: 'A cinematic promotional film crafted for Abacus Campus, tracing the cognitive visual journey Paper → Mind → Reality to show how numbers build sharper, confident minds.',
    films: [
      {
        title: 'The Mind Behind the Numbers',
        desc: 'Follows a fluid visual journey: Paper → Mind → Reality. The film begins with pencil drawings, moves into abstract representations of mathematical thinking, and resolves in a realistic classroom where a child solves complex calculations independently with effortless focus. Concluding with the definitive statement: "Abacus Campus — Where Numbers Build Minds."',
        meta: 'Promotional Film · 9:16 Vertical Reel · Abacus Campus',
        video: 'https://youtube.com/shorts/cd9pQqzCpTA',
        thumb: '',
        vert: true
      }
    ]
  },

  'commercials': {
    label: 'Commercials · Brand Films',
    title: 'Commercials & Brand Films',
    blurb: 'Cinematic brand narratives for broadcast and digital — from pediatric healthcare brand films and high-altitude pilgrimage journeys to cognitive education and sensory product commercials.',
    films: [
      {
        title: 'Abacus Campus — The Mind Behind the Numbers',
        desc: 'Visual journey from paper drawings to abstract mathematical thinking and real classroom confidence. "Abacus Campus — Where Numbers Build Minds."',
        meta: 'Cognitive Education Commercial · 9:16 Reels',
        video: 'https://youtube.com/shorts/cd9pQqzCpTA',
        thumb: '',
        vert: true
      },
      {
        title: 'Neo Belva — Empowering Every Child',
        desc: 'An uplifting, cinematic promotional film capturing sensory therapy milestones, play-based early intervention, and parent-therapist collaboration with warmth and emotional resonance.',
        meta: 'Commercial & Brand Film · 4K',
        video: 'https://youtu.be/o1bhc6LN30Y',
        thumb: '',
        vert: false
      },
      {
        title: 'Char Dham Yatra',
        desc: 'A cinematic invitation to the Char Dham Yatra. Temples, mountain roads and the pilgrimage between them, graded warm and edited as one continuous journey.',
        meta: 'Travel commercial · Char Dham Yatra',
        video: 'https://youtu.be/q_vyKUlcIUA',
        thumb: '',
        vert: false
      },
      {
        title: 'Godavari Ghee',
        desc: 'Product-first advertising. Texture, pour and steam held long enough to be felt, with the pack landing clean at the end.',
        meta: 'Product commercial · Godavari',
        video: 'https://youtu.be/jTgPh0sl-Dk',
        thumb: '',
        vert: false
      }
    ]
  },

  'web-platforms': {
    label: 'Websites & Digital Platforms',
    title: 'Enterprise & Interactive Web Platforms',
    blurb: 'Corporate flagships and interactive digital headquarters engineered for scale, bilingual architecture, and real business impact.',
    films: [],
    cases: [VASUDHA_CASE, PRANIC_CASE, RASHMI_CASE]
  },

  'rashmi-katari': {
    label: 'Web · Holistic Sanctuary',
    title: 'Rashmi Katari — Virupaksha Niramayata',
    blurb: 'Wellness website with kinetic typography reveals, living landscape motion art, and Five Elements wellness architecture.',
    films: [],
    cases: [RASHMI_CASE]
  },

  'vasudha-pharma': {
    label: 'Web · Corporate',
    title: 'Vasudha Pharma Chem Limited',
    blurb: 'Global Active Pharmaceutical Ingredient (API) and CDMO manufacturing flagship with multi-language architecture and ESG governance.',
    films: [],
    cases: [VASUDHA_CASE]
  },

  'pranic-healing': {
    label: 'Web · Foundation',
    title: 'Pranic Healing AP & Telangana Chapter',
    blurb: 'Official digital portal for energy healing, meditation and courses under Grand Master Choa Kok Sui (GMCKS) with real-time session booking.',
    films: [],
    cases: [PRANIC_CASE]
  },

  'aura-organics': {
    label: 'Branding · Identity & Packaging',
    title: 'Aura Organics Botanical Wellness',
    blurb: 'Complete brand identity and 5-product luxury packaging system rooted in Sanskrit botanical traditions.',
    films: [],
    cases: [AURA_CASE]
  },

  'door-1147': {
    label: 'AI · Suspense-Thriller · Micro-Drama',
    title: 'The Door at 11:47',
    blurb: 'A cinematic suspense-thriller micro-drama — story, VFX, and edit entirely authored using generative AI by Zai Labs. Ancient devices. Parallel worlds. A woman who remembers what he forgot.',
    films: [
      {
        title: 'The Door at 11:47 — Official Trailer',
        desc: 'Dev receives a mysterious bronze device engraved with ancient symbols. It scans him. It shows him a battlefield — an older, battle-worn version of himself. Then Mira arrives, rain-soaked and knowing. Six black-armored figures appear in the corridor. A golden portal opens. Two moons rise over a burning world. "But I remember you." The story has already begun.',
        meta: 'AI Micro-Drama Trailer · Lavanya Productions · A Micro-Drama Original',
        video: 'https://youtu.be/r9kHcvYWZ4c',
        thumb: 'assets/door-1147-thumb.webp',
        vert: false
      }
    ]
  }
};

/* Services page → the films that belong to each card.
   films: [ '<project key>', <index in that project's films array> ] */
var ZL_SERVICES = {
  'website-development': {
    label: 'Service · 01',
    title: 'Website Development',
    blurb: 'Enterprise portals, corporate flagships, and high-performance web experiences engineered for scale, speed, and real business impact.',
    films: [],
    cases: [VASUDHA_CASE, PRANIC_CASE, RASHMI_CASE]
  },
  'branding-creative': {
    label: 'Service · 02',
    title: 'Branding & Creative Design',
    blurb: 'Complete identity systems — mark, packaging and shelf presence built as one language.',
    films: [],
    cases: [AURA_CASE]
  },
  'commercial-videos': {
    label: 'Service · 03',
    title: 'AI Commercials & Promotional Reels',
    blurb: 'Advertising built around the product — AI brand characters, promotional reels, pack shots, and social cuts.',
    films: [['abacus-campus', 0], ['neo-belva', 0], ['orbit-campaign', 2], ['orbit-campaign', 1]]
  },
  'whiteboard-animation': {
    label: 'Service · 04',
    title: 'Whiteboard Animation',
    blurb: 'Hand-drawn frames doing the explaining — pencil on paper, brought to motion.',
    films: [['ai-films', 0]]
  },
  'digital-marketing': {
    label: 'Service · 05',
    title: 'Digital Marketing',
    blurb: 'Paid distribution built for the outcome the client actually wants — conversations, pipeline, and measurable growth.',
    films: [],
    cases: [MARKETING_CASE]
  },
  'long-form-films': {
    label: 'Service · 06',
    title: 'Long Form AI Films',
    blurb: 'Full length work where the whole film is authored rather than shot.',
    films: [['door-1147', 0], ['ai-films', 1], ['ai-films', 0]]
  },
  'corporate-videos': {
    label: 'Service · 07',
    title: 'Corporate Presentation Videos',
    blurb: 'Films that let an organisation be understood in a couple of minutes.',
    films: [['neo-belva', 0], ['orbit-campaign', 0]]
  }
};

(function () {
  // Look up by own key only, so ?p=constructor is "not found" and not a broken page
  function pick(map, key) {
    return key && Object.prototype.hasOwnProperty.call(map, key) ? map[key] : null;
  }

  function ytId(u) {
    var m = String(u).match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);
    return m ? m[1] : (/^[\w-]{11}$/.test(u) ? u : '');
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function safeUrl(u) {
    var s = String(u || '').trim();
    if (/^(https?:\/\/|\/|assets\/|mailto:|tel:|https:\/\/wa\.me)/i.test(s)) {
      return s;
    }
    return '#';
  }

  function embedSrc(u) {
    var raw = String(u || '').trim();
    var y = ytId(raw);
    if (y) return { tag: 'iframe', src: 'https://www.youtube-nocookie.com/embed/' + y + '?autoplay=1&rel=0&playsinline=1' };
    if (/\.mp4($|\?)/i.test(raw) && /^https?:\/\//i.test(raw)) return { tag: 'video', src: raw };
    if (/vimeo\.com\/(\d+)/.test(raw)) return { tag: 'iframe', src: 'https://player.vimeo.com/video/' + raw.match(/vimeo\.com\/(\d+)/)[1] + '?autoplay=1' };
    if (/^https:\/\//i.test(raw)) {
      return { tag: 'iframe', src: raw + (raw.indexOf('?') > -1 ? '&' : '?') + 'autoplay=true' };
    }
    return { tag: 'iframe', src: 'about:blank' };
  }

  function fallbackPoster(f) {
    if (f.thumb) return '';
    var y = ytId(f.video);
    return y ? 'https://i.ytimg.com/vi/' + y + '/hqdefault.jpg' : '';
  }

  var ZL_WA = '917895367999';
  var ZL_MAIL = 'zailabsmedia@gmail.com';

  function poster(f) {
    if (f.thumb) return f.thumb;
    var y = ytId(f.video);
    return y ? 'https://i.ytimg.com/vi/' + y + '/maxresdefault.jpg' : '';
  }

  /* ---------- player overlay ---------- */
  var box, frame, inner, cap, last;

  // While the player is open, everything behind it is out of reach
  var held = [];
  function show(title) {
    box.setAttribute('aria-label', title || 'Media viewer');
    box.hidden = false;
    document.body.style.overflow = 'hidden';
    held = Array.prototype.filter.call(document.body.children, function (el) {
      return el !== box && !el.inert && el.tagName !== 'SCRIPT';
    });
    held.forEach(function (el) { el.inert = true; });
    box.querySelector('.vl-close').focus();
  }

  function openSrc(url, title, vert) {
    if (!box) return;
    var e = embedSrc(url);
    inner.innerHTML = e.tag === 'video'
      ? '<video src="' + esc(e.src) + '" controls autoplay playsinline></video>'
      : '<iframe src="' + esc(e.src) + '" title="' + esc(title || 'Video player') + '" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>';
    if (cap) cap.textContent = title || '';
    frame.classList.toggle('is-vert', !!vert);
    show(title);
  }

  function openImg(src, title) {
    if (!box) return;
    inner.innerHTML = '<img class="vl-img" src="' + esc(src) + '" alt="' + esc(title || '') + '">';
    if (cap) cap.textContent = title || '';
    frame.classList.remove('is-vert');
    frame.classList.add('is-img');
    show(title);
  }

  function close() {
    if (!box || box.hidden) return;
    if (frame) frame.classList.remove('is-img');
    inner.innerHTML = '';
    box.hidden = true;
    document.body.style.overflow = '';
    held.forEach(function (el) { el.inert = false; });
    held = [];
    if (last) last.focus();
  }

  function bindPlayer() {
    box = document.getElementById('videoLightbox');
    if (!box) return;
    frame = box.querySelector('.vl-frame');
    inner = document.getElementById('videoLightboxInner');
    cap = box.querySelector('.vl-cap');

    box.addEventListener('click', function (e) {
      if (e.target === box || e.target.closest('.vl-close')) close();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') close();
    });

    // any element on any page carrying data-yt
    document.querySelectorAll('[data-yt]').forEach(function (el) {
      el.addEventListener('click', function () {
        last = el;
        openSrc(el.getAttribute('data-yt'), el.getAttribute('data-title') || '', el.getAttribute('data-vert') === 'true');
      });
    });
  }

  /* ---------- detail page ---------- */
  function renderProject() {
    var wrap = document.getElementById('pdFilms');
    if (!wrap) return;

    var q = new URLSearchParams(location.search);
    var key = q.get('p');
    var proj = pick(ZL_PROJECTS, key);

    var svc = pick(ZL_SERVICES, q.get('s'));
    if (svc) {
      var back = document.getElementById('pdBack');
      if (back) {
        back.href = 'services.html';
        back.textContent = 'Back to all services';
      }
      proj = {
        label: svc.label,
        title: svc.title,
        blurb: svc.blurb,
        cases: svc.cases || [],
        films: svc.films.map(function (r) {
          var src = ZL_PROJECTS[r[0]];
          return src && src.films[r[1]];
        }).filter(Boolean)
      };
    }

    if (!proj) {
      var t = document.getElementById('pdTitle');
      if (t) t.textContent = 'Project not found';
      wrap.innerHTML = '<p class="pd-empty">That project does not exist yet. <a href="projects.html">See all projects</a></p>';
      return;
    }

    document.title = proj.title + ' — Zai Labs Private Limited';
    var el;
    if ((el = document.getElementById('pdLabel'))) el.textContent = proj.label;
    if ((el = document.getElementById('pdTitle'))) {
      if (proj.title && proj.title.indexOf(' ') !== -1) {
        var words = proj.title.split(' ');
        var lastWord = words.pop();
        el.innerHTML = esc(words.join(' ')) + ' <span class="gradient-text">' + esc(lastWord) + '</span>';
      } else {
        el.textContent = proj.title || '';
      }
    }
    if ((el = document.getElementById('pdBlurb'))) el.textContent = proj.blurb;
    document.querySelectorAll('.page-hero .reveal').forEach(function (e) { e.classList.add('visible'); });

    function shot(g, cls) {
      return '<button class="' + cls + '" type="button" data-shot="' + esc(g.img) + '" data-cap="' + esc(g.caption || '') + '">'
        + '<span class="pd-shot-img"><img src="' + esc(g.img) + '" alt="' + esc(g.caption || '') + '" loading="lazy"></span>'
        + '<span class="pd-shot-cap">' + esc(g.caption || '') + '</span></button>';
    }

    function getFeatIcon(iconName) {
      var icons = {
        globe: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>',
        building: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="2" width="16" height="20" rx="2" ry="2"></rect><line x1="9" y1="22" x2="9" y2="22.01"></line><line x1="15" y1="22" x2="15" y2="22.01"></line><line x1="9" y1="6" x2="9.01" y2="6"></line><line x1="15" y1="6" x2="15.01" y2="6"></line><line x1="9" y1="10" x2="9.01" y2="10"></line><line x1="15" y1="10" x2="15.01" y2="10"></line><line x1="9" y1="14" x2="9.01" y2="14"></line><line x1="15" y1="14" x2="15.01" y2="14"></line></svg>',
        layers: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"></polygon><polyline points="2 17 12 22 22 17"></polyline><polyline points="2 12 12 17 22 12"></polyline></svg>',
        users: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>',
        shield: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>',
        sparkles: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"></path></svg>',
        message: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>',
        clock: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>',
        compass: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"></polygon></svg>',
        book: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>'
      };
      return icons[iconName] || icons.sparkles;
    }

    function caseVisuals(k, ci) {
      var groups = k.groups || (k.gallery && k.gallery.length ? [{ title: 'Selected work', items: k.gallery }] : []);
      if (!groups.length && (!k.hero || k.features)) return '';
      var count = groups.reduce(function (n, g) { return n + g.items.length; }, 0);
      var id = 'pdMore' + ci;
      return '<div class="pd-visuals">'
        + (k.hero && !k.features ? '<div class="pd-hero-shot">' + shot(k.hero, 'pd-shot is-hero') + '</div>' : '')
        + (count
            ? '<button class="pd-more" type="button" aria-expanded="false" aria-controls="' + id + '" data-more="' + id + '">'
              + '<span class="pd-more-label">' + esc(k.moreLabel || 'View more visuals') + '</span>'
              + '<span class="pd-more-count">' + count + ' images</span></button>'
              + '<div class="pd-groups" id="' + id + '" hidden>'
              + groups.map(function (g) {
                  return '<section class="pd-group">'
                    + '<div class="pd-group-head"><h3>' + esc(g.title) + '</h3>'
                    + (g.note ? '<span>' + esc(g.note) + '</span>' : '') + '</div>'
                    + '<div class="pd-group-grid">' + g.items.map(function (it) { return shot(it, 'pd-shot'); }).join('') + '</div>'
                    + '</section>';
                }).join('')
              + '</div>'
            : '')
        + '</div>';
    }

    var cases = proj.cases || [];
    var caseHtml = cases.map(function (k, ci) {
      if (k.features && k.features.length) {
        var tags = k.tags || [k.period, k.channels];
        return '<article class="pd-case reveal" data-theme="' + esc(k.theme || 'sky') + '">'
          + '<div class="pd-hero-split">'
          + '<div class="pd-hero-intel">'
          + '<div class="pd-showcase-badge"><span class="pd-live-pulse" aria-hidden="true"></span><span>' + esc(k.badge || 'Live Production Portal') + '</span></div>'
          + '<h2 class="pd-case-client">' + esc(k.client) + '</h2>'
          + '<div class="pd-meta-pills">' + tags.map(function (t) { return '<span class="pd-pill">' + esc(t) + '</span>'; }).join('') + '</div>'
          + '<p class="pd-case-body">' + esc(k.summary) + '</p>'
          + '<div class="pd-case-actions">'
          + (!k.hidePrimaryBtn && k.link ? '<a class="btn btn-primary pd-cta-btn" href="' + esc(safeUrl(k.link)) + '" target="_blank" rel="noopener"><span>' + esc(k.linkText || 'Visit Live Website') + '</span><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="7" y1="17" x2="17" y2="7"></line><polyline points="7 7 17 7 17 17"></polyline></svg></a>' : '')
          + (k.secondaryLink ? '<a class="btn ' + (k.hidePrimaryBtn ? 'btn-primary pd-cta-btn' : 'btn-outline pd-cta-alt') + '" href="' + esc(safeUrl(k.secondaryLink)) + '" target="_blank" rel="noopener">' + (k.hidePrimaryBtn ? '<span>' : '') + esc(k.secondaryLinkText || 'Learn More') + (k.hidePrimaryBtn ? '</span><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="7" y1="17" x2="17" y2="7"></line><polyline points="7 7 17 7 17 17"></polyline></svg>' : '') + '</a>' : '')
          + (k.tertiaryLink ? '<a class="btn btn-outline pd-cta-alt" href="' + esc(safeUrl(k.tertiaryLink)) + '"' + (k.tertiaryLink.indexOf('http') === 0 || k.tertiaryLink.indexOf('.pdf') !== -1 ? ' target="_blank" rel="noopener"' : '') + '>' + esc(k.tertiaryLinkText || 'Learn More') + '</a>' : '')
          + '</div>'
          + '</div>'
          + (k.hero ? '<div class="pd-browser-mockup">'
              + '<div class="pd-browser-bar">'
              + '<div class="pd-browser-dots"><span class="dot-red"></span><span class="dot-yellow"></span><span class="dot-green"></span></div>'
              + (k.link && k.isSite !== false
                  ? '<a class="pd-browser-url is-link" href="' + esc(safeUrl(k.link)) + '" target="_blank" rel="noopener" title="Open the website: ' + esc(k.displayUrl || '') + '">'
                    + '<svg class="lock-icon" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>'
                    + '<span>' + esc(k.displayUrl || k.link) + '</span>'
                    + '<svg class="ext-icon" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>'
                    + '</a>'
                  : '<div class="pd-browser-url">'
                    + '<span>' + esc(k.displayUrl || k.client) + '</span>'
                    + '</div>')
              + (k.isSite === false || k.live === false ? '' : '<div class="pd-browser-status"><span class="pd-status-dot"></span><span>LIVE</span></div>')
              + '</div>'
              + '<div class="pd-browser-viewport">'
              + '<img src="' + esc(k.hero.img) + '" alt="' + esc(k.hero.caption || k.client) + '" class="pd-browser-img" loading="lazy">'
              + '<div class="pd-browser-overlay">'
              + (k.link && k.isSite !== false ? '<a class="pd-browser-zoom-btn" href="' + esc(k.link) + '" target="_blank" rel="noopener"><span>' + (k.live === false ? 'Open the Website' : 'Visit Official Website') + '</span><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M7 17L17 7M17 7H7M17 7V17"/></svg></a>' : '<span class="pd-browser-zoom-btn">View Preview</span>')
              + '</div>'
              + '</div>'
              + '</div>' : '')
          + '</div>'
          + (k.metrics && k.metrics.length
              ? '<div class="pd-metrics-wrap">'
                + '<div class="pd-metrics-head">'
                + '<span class="pd-feat-tag-badge">CAMPAIGN VELOCITY &amp; BENCHMARKS</span>'
                + '<h3 class="pd-metrics-heading">Performance Metrics &amp; Proven Outcomes</h3>'
                + '</div>'
                + '<dl class="pd-metrics">' + k.metrics.map(function (m) {
                    return '<div class="pd-metric-card">'
                      + '<dt>' + esc(m.v) + '</dt>'
                      + '<dd>' + esc(m.l) + '</dd>'
                      + (m.sub ? '<span class="metric-sub">' + esc(m.sub) + '</span>' : '')
                      + '</div>';
                  }).join('') + '</dl>'
                + '</div>'
              : '')
          + '<div class="pd-feat-wrap">'
          + '<div class="pd-feat-head">'
          + '<span class="pd-feat-tag-badge">' + esc(k.capabilitiesBadge || 'ENGINEERED CAPABILITIES') + '</span>'
          + '<h3 class="pd-feat-heading">' + esc(k.capabilitiesTitle || 'Special Features & Technical Architecture') + '</h3>'
          + '<p class="pd-feat-sub">' + esc(k.capabilitiesSub || 'Custom digital infrastructure engineered for scalability, speed, and real enterprise impact.') + '</p>'
          + '</div>'
          + '<div class="pd-feat-grid">'
          + k.features.map(function (f, idx) {
              return '<div class="pd-feat-card">'
                + '<div class="pd-card-top">'
                + '<div class="pd-icon-box">' + getFeatIcon(f.icon) + '</div>'
                + '<span class="pd-card-num">// 0' + (idx + 1) + '</span>'
                + '</div>'
                + '<span class="pd-feat-tag">' + esc(f.tag) + '</span>'
                + '<h4 class="pd-feat-title">' + esc(f.title) + '</h4>'
                + '<p class="pd-feat-desc">' + esc(f.desc) + '</p>'
                + '</div>';
            }).join('')
          + '</div>'
          + '</div>'
          + caseVisuals(k, ci)
          + '</article>';
      }

      return '<article class="pd-case reveal">'
        + '<div class="pd-case-head">'
        + '<h2 class="pd-case-client">' + esc(k.client) + '</h2>'
        + '<span class="pd-case-meta">' + esc(k.period) + '</span>'
        + '<span class="pd-case-meta">' + esc(k.channels) + '</span>'
        + '</div>'
        + '<p class="pd-case-body">' + esc(k.summary) + '</p>'
        + (k.metrics && k.metrics.length
            ? '<dl class="pd-metrics">' + k.metrics.map(function (m) {
                return '<div class="pd-metric-card">'
                  + '<dt>' + esc(m.v) + '</dt>'
                  + '<dd>' + esc(m.l) + '</dd>'
                  + (m.sub ? '<span class="metric-sub">' + esc(m.sub) + '</span>' : '')
                  + '</div>';
              }).join('') + '</dl>'
            : '')
        + caseVisuals(k, ci)
        + (k.link ? '<div style="margin-top:1.5rem"><a class="btn btn-outline" href="' + esc(k.link) + '" target="_blank" rel="noopener">' + esc(k.linkText || 'Visit Live Website →') + '</a></div>' : '')
        + '</article>';
    }).join('');

    var films = proj.films || [];
    if (!films.length) {
      wrap.innerHTML = caseHtml || '<p class="pd-empty">Work from this project is coming soon.</p>';
      bindShots(wrap);
      wrap.querySelectorAll('.reveal').forEach(function (e) { e.classList.add('visible'); });
      return;
    }

    wrap.innerHTML = caseHtml + films.map(function (f, i) {
      var p = poster(f);
      var ready = !!f.video;
      f.fb = fallbackPoster(f);
      return '<article class="pd-film reveal' + (f.vert ? ' is-vert' : '') + (ready ? '' : ' is-pending') + '">'
        + (ready
            ? '<button class="pd-media" data-film="' + i + '" type="button" aria-label="Play ' + esc(f.title) + '">'
              + (p ? '<img src="' + esc(p) + '" alt="" loading="lazy"' + (f.fb ? ' data-fallback="' + esc(f.fb) + '"' : '') + '>' : '')
              + '<span class="pd-play" aria-hidden="true"></span></button>'
            : '<div class="pd-media">'
              + (p ? '<img src="' + esc(p) + '" alt="" loading="lazy"' + (f.fb ? ' data-fallback="' + esc(f.fb) + '"' : '') + '>' : '')
              + '</div>')
        + '<div class="pd-text">'
        + (f.meta ? '<span class="pd-meta">' + esc(f.meta) + '</span>' : '')
        + '<h2 class="pd-title">' + esc(f.title) + '</h2>'
        + '<p class="pd-desc">' + esc(f.desc) + '</p>'
        + (ready
            ? '<div class="pd-ask">'
              + '<a class="pd-cta" target="_blank" rel="noopener" href="https://wa.me/' + ZL_WA
                + '?text=' + encodeURIComponent('Hi Zai Labs — I saw ' + f.title + ' on your site and I would like something like this.')
                + '">Enquire about this</a>'
              + '<a class="pd-ask-alt" href="mailto:' + ZL_MAIL
                + '?subject=' + encodeURIComponent('Enquiry — ' + f.title)
                + '&body=' + encodeURIComponent('Hi Zai Labs,\n\nI saw ' + f.title + ' on your site and I would like something like this.\n\n')
                + '">or email us</a>'
              + '</div>'
            : '<span class="pd-soon">Uploading soon</span>')
        + '</div></article>';
    }).join('');

    wrap.querySelectorAll('img[data-fallback]').forEach(function (img) {
      function swap() {
        img.removeEventListener('error', swap);
        img.src = img.getAttribute('data-fallback');
      }
      img.addEventListener('error', swap);
      if (img.complete && !img.naturalWidth) swap();
    });

    wrap.querySelectorAll('[data-film]').forEach(function (b) {
      b.addEventListener('click', function () {
        var f = films[+b.getAttribute('data-film')];
        last = b;
        openSrc(f.video, f.title + (f.meta ? ' — ' + f.meta : ''), f.vert);
      });
    });

    bindShots(wrap);
    wrap.querySelectorAll('.reveal').forEach(function (e) { e.classList.add('visible'); });
  }

  function bindShots(scope) {
    scope.querySelectorAll('[data-more]').forEach(function (b) {
      b.addEventListener('click', function () {
        var panel = document.getElementById(b.getAttribute('data-more'));
        if (!panel) return;
        var open = panel.hidden;
        panel.hidden = !open;
        b.setAttribute('aria-expanded', String(open));
        b.classList.toggle('is-open', open);
        b.querySelector('.pd-more-label').textContent = open ? 'Hide the full identity' : 'View the full identity';
      });
    });
    scope.querySelectorAll('[data-shot]').forEach(function (b) {
      b.addEventListener('click', function () {
        last = b;
        openImg(b.getAttribute('data-shot'), b.getAttribute('data-cap') || '');
      });
    });
  }

  /* ---------- project cards wear their cycling frames / case stills ---------- */
  function paintCards() {
    document.querySelectorAll('.project-card.has-work').forEach(function (card) {
      var link = card.querySelector('.pc-link');
      var vis = card.querySelector('.project-visual');
      if (!link || !vis) return;
      var m = link.getAttribute('href').match(/[?&]p=([\w-]+)/);
      var proj = m && pick(ZL_PROJECTS, m[1]);
      if (!proj) return;

      var images = [];
      var films = (proj.films || []).filter(function (f) { return !!f.video || !!f.thumb; });
      if (films.length) {
        images = films.map(function (f) {
          return { url: poster(f), fallback: fallbackPoster(f) };
        });
      } else if (proj.cases && proj.cases.length > 1) {
        // Multiple cases (e.g. Vasudha Pharma + Pranic Healing)
        proj.cases.forEach(function (c) {
          if (c.hero && c.hero.img) images.push({ url: c.hero.img });
        });
      }

      if (!images.length) return;

      var stack = document.createElement('div');
      stack.className = 'pc-stack';
      var tiles = images.map(function (item, i) {
        var tile = document.createElement('span');
        tile.className = 'pc-tile' + (i === 0 ? ' is-on' : '');
        var p = item.url;
        if (p) {
          var probe = new Image();
          probe.onload = function () { tile.style.backgroundImage = 'url("' + p + '")'; };
          probe.onerror = function () {
            if (item.fallback) tile.style.backgroundImage = 'url("' + item.fallback + '")';
          };
          probe.src = p;
        }
        stack.appendChild(tile);
        return tile;
      });
      vis.insertBefore(stack, vis.firstChild);

      if (tiles.length < 2) return;
      var at = 0;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      setInterval(function () {
        if (document.documentElement.classList.contains('motion-paused')) return;
        tiles[at].classList.remove('is-on');
        at = (at + 1) % tiles.length;
        tiles[at].classList.add('is-on');
      }, 3600);
    });
  }

  /* ---------- homepage showreel ---------- */
  function bindReel() {
    var btn = document.getElementById('heroReel');
    if (!btn) return;
    var meta = document.getElementById('heroReelMeta');
    if (!ZL_REEL || !ZL_REEL.video) {
      btn.hidden = true;
      btn.style.display = 'none';
      return;
    }
    btn.hidden = false;
    btn.style.display = '';
    btn.classList.remove('is-pending');
    btn.disabled = false;
    if (meta) meta.textContent = ZL_REEL.meta || '';
    btn.addEventListener('click', function () {
      last = btn;
      openSrc(ZL_REEL.video, 'Zai Labs — Showreel', false);
    });
  }

  /* ---------- deep link / scroll to element ---------- */
  function openDeepLink() {
    var want = new URLSearchParams(location.search).get('open');
    if (!want) return;
    var targets = {
      showreel: '#heroReel'
    };
    var el = document.querySelector(targets[want] || '');
    if (!el) return;
    setTimeout(function () {
      var box = el.getBoundingClientRect();
      window.scrollTo({ top: Math.max(0, window.scrollY + box.top - window.innerHeight / 2), behavior: 'smooth' });
      el.classList.add('zl-flash');
      setTimeout(function () { el.classList.remove('zl-flash'); }, 2600);
    }, 320);
  }

  /* ---------- arriving from a Services card ---------- */
  function preselectFilter() {
    var want = new URLSearchParams(location.search).get('c');
    if (!want) return;
    var btn = document.querySelector('.filter-btn[data-filter="' + want + '"]');
    if (btn) btn.click();
  }

  function start() {
    renderProject();
    paintCards();
    bindPlayer();
    bindReel();
    preselectFilter();
    openDeepLink();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
