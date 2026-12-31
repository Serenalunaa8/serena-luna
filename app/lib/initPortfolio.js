export function initPortfolio({ ME, STATS, SKILLS, WORK, TOOLS }) {
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      /* =================================================================
         06 / SOUND (WebAudio 8-bit blips)
         ================================================================= */
      let audioCtx = null;
      let muted = false;
      const REFF_START = 60;
      const REFF_END = 93;
      const bgmAudio = typeof Audio !== 'undefined' ? new Audio('/audio/begin-again.mp3') : null;
      if (bgmAudio) {
        bgmAudio.loop = false;
        bgmAudio.volume = 0.28;
        bgmAudio.preload = 'metadata';
        bgmAudio.addEventListener('loadedmetadata', () => {
          if (bgmAudio.currentTime < REFF_START || bgmAudio.currentTime >= REFF_END) {
            bgmAudio.currentTime = REFF_START;
          }
        });
        bgmAudio.addEventListener('timeupdate', () => {
          if (bgmAudio.currentTime >= REFF_END) {
            bgmAudio.currentTime = REFF_START;
            if (!muted) bgmAudio.play().catch(() => {});
          }
        });
      }

      function tryPlayBgm() {
        if (muted || !bgmAudio) return;
        if (bgmAudio.readyState >= 1 && (bgmAudio.currentTime < REFF_START || bgmAudio.currentTime >= REFF_END)) {
          bgmAudio.currentTime = REFF_START;
        }
        bgmAudio.play().catch(() => {});
      }

      function ensureAudio() {
        if (!audioCtx) {
          const Ctx = window.AudioContext || window.webkitAudioContext;
          if (Ctx) audioCtx = new Ctx();
        }
        if (audioCtx && audioCtx.state === 'suspended') {
          audioCtx.resume().catch(() => {});
        }
        tryPlayBgm();
      }
      window.addEventListener('pointerdown', ensureAudio, { once: true });
      window.addEventListener('keydown', ensureAudio, { once: true });

      function blip(freqs, type = 'square', len = 0.055, vol = 0.035) {
        if (muted || !audioCtx) return;
        const list = Array.isArray(freqs) ? freqs : [freqs];
        const now = audioCtx.currentTime;
        list.forEach((f, idx) => {
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.type = type;
          const t0 = now + idx * (len * 0.95);
          osc.frequency.setValueAtTime(f, t0);
          gain.gain.setValueAtTime(vol, t0);
          gain.gain.exponentialRampToValueAtTime(0.0008, t0 + len);
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          osc.start(t0);
          osc.stop(t0 + len + 0.01);
        });
      }

      const soundBtn = document.getElementById('sound-btn');
      soundBtn.addEventListener('click', () => {
        ensureAudio();
        muted = !muted;
        soundBtn.textContent = muted ? '×' : '♪';
        soundBtn.setAttribute('aria-label', muted ? 'Unmute sound' : 'Mute sound');
        if (bgmAudio) {
          if (muted) bgmAudio.pause();
          else tryPlayBgm();
        }
        if (!muted) blip([523, 659], 'square', 0.05, 0.035);
      });

      /* =================================================================
         04 / PIXEL SPRITES IN CODE
         ================================================================= */
      const PAL = {
        X: '#141414',
        K: '#141414',
        W: '#fffdf7',
        G: '#d9dce8',
        Y: '#f5c542',
        O: '#d9902a',
        D: '#b8741c',
        C: '#f2a65a',
        c: '#d27f35',
        P: '#ff5a36',
        p: '#c43d20',
        Q: '#ffb09c',
        E: '#f4ede0',
        S: '#2343c4',
        s: '#9fb2ff',
        L: '#3f7d5c',
        l: '#22503a'
      };

      function outline(rows) {
        const h = rows.length;
        const w = rows[0].length;
        const g = Array.from({ length: h + 2 }, () => Array(w + 2).fill('.'));
        for (let y = 0; y < h; y++) {
          for (let x = 0; x < w; x++) {
            if (rows[y][x] !== '.') g[y + 1][x + 1] = rows[y][x];
          }
        }
        const out = g.map((r) => r.slice());
        const dirs = [[1,0],[-1,0],[0,1],[0,-1]];
        for (let y = 0; y < h + 2; y++) {
          for (let x = 0; x < w + 2; x++) {
            if (g[y][x] !== '.') continue;
            for (const [dx, dy] of dirs) {
              const ny = y + dy, nx = x + dx;
              if (ny >= 0 && ny < h + 2 && nx >= 0 && nx < w + 2 && g[ny][nx] !== '.') {
                out[y][x] = 'X';
                break;
              }
            }
          }
        }
        return out.map((r) => r.join(''));
      }

      function sprite(rows, palette = PAL, scale = 1) {
        const h = rows.length;
        const w = rows[0].length;
        const c = document.createElement('canvas');
        c.width = w * scale;
        c.height = h * scale;
        const ctx = c.getContext('2d');
        for (let y = 0; y < h; y++) {
          for (let x = 0; x < w; x++) {
            const ch = rows[y][x];
            if (ch === '.' || !palette[ch]) continue;
            ctx.fillStyle = palette[ch];
            ctx.fillRect(x * scale, y * scale, scale, scale);
          }
        }
        return c.toDataURL();
      }

      const COIN_ROWS = [
        '....OOOO....',
        '..OOYYYYOO..',
        '.OYYWWYYYYO.',
        '.OYWYYYYYYO.',
        'OYYWYYDDYYYO',
        'OYYYYDYYDYYO',
        'OYYYYDYYDYYO',
        'OYYYYYDDYYYO',
        '.OYYYYYYYDO.',
        '.OYYYYYYDDO.',
        '..OODDDDOO..',
        '....OOOO....'
      ];
      const CURSOR_ROWS = [
        'X...........',
        'XX..........',
        'XWX.........',
        'XWWX........',
        'XWWGX.......',
        'XWWGGX......',
        'XWWGGGX.....',
        'XWWGGGGX....',
        'XWWGGGGGX...',
        'XWWGGGGGGX..',
        'XWWGGGGXXXX.',
        'XWWXGGGX....',
        'XWX.XGGGX...',
        'XX..XGGGX...',
        'X....XGGGX..',
        '.....XGGGX..',
        '......XXX...'
      ];
      const SPARKLE_ROWS = [
        '....S....',
        '....S....',
        '...SsS...',
        '..SsWsS..',
        'SSsWWWsSS',
        '..SsWsS..',
        '...SsS...',
        '....S....',
        '....S....'
      ];
      const CAT_A = outline([
        '.............C...C..',
        '.............CC.CC..',
        'C............CCCCC..',
        'C............CKCKC..',
        '.C...........CCPCC..',
        '..CCCCCCCCCCCCCCC...',
        '..CCcCCWWCcCCCCC....',
        '..CCcCWWWWcCCCCC....',
        '..CCCCCCCCCCCCCC....',
        '..CC.CC......CC.CC..'
      ]);
      const CAT_B = outline([
        '.............C...C..',
        '.............CC.CC..',
        'C............CCCCC..',
        'C............CKCKC..',
        '.C...........CCPCC..',
        '..CCCCCCCCCCCCCCC...',
        '..CCcCCWWCcCCCCC....',
        '..CCcCWWWWcCCCCC....',
        '..CCCCCCCCCCCCCC....',
        '...CC.CC....CC.CC...'
      ]);
      const DOG_A = outline([
        '..............KK......',
        '.............KEEE.....',
        '............KKEKEE....',
        '............KEEEEEK...',
        'E...........KEEEE.....',
        '.E..........EEEE......',
        '..EEEEEEEKKEEEE.......',
        '..EEEKKEEEEEEEE.......',
        '..EEEKKEEEEEEEE.......',
        '..EE.EE.....EE.EE.....'
      ]);
      const DOG_B = outline([
        '..............KK......',
        '.............KEEE.....',
        '............KKEKEE....',
        '............KEEEEEK...',
        'E...........KEEEE.....',
        '.E..........KEEEE.....',
        'E.EEEEEEEKKEEEE.......',
        '..EEEKKEEEEEEEE.......',
        '..EEEKKEEEEEEEE.......',
        '...EE.EE...EE.EE......'
      ]);
      const PLANT_ROWS = [
        '....P......P.....',
        '...PpP....PpP....',
        '....l......l.....',
        '.L..l..L...l..L..',
        '.LL.l.LL..l..LL..',
        'LlL.lLlL..lLlLl..',
        'LlLLLlLLL.LLlLL..',
        'LllLLllLlLLllLLL.',
        '.LllLllLLllLllLL.',
        '.LlllLLlllLlllL..',
        '..LLLllllLLLLL...',
        '...LLLLLLLLLL....'
      ];

      function buildFlowerUrl(stage) {
        const head = outline([
          '...QQQQQ...',
          '..QPPPPPQ..',
          '.QPPPPPQPQ.',
          'QPPPKKKPPPQ',
          'QPPKYKYKPPQ',
          'QPPKKKKKPPQ',
          'QPPKYKYKPPQ',
          'QPPPKKKPPPQ',
          '.QPPPPPQPQ.',
          '..QPPPPPQ..',
          '...QQQQQ...'
        ]);
        const stemRows = 3 + stage * 2;
        const totalStem = stemRows * 2;
        const w = head[0].length;
        const mid = Math.floor(w / 2);
        const rows = head.slice();
        for (let r = 0; r < totalStem; r++) {
          const line = Array(w).fill('.');
          line[mid - 1] = 'X';
          line[mid] = 'S';
          line[mid + 1] = 'X';
          if (r % 4 === 1) {
            const side = Math.floor(r / 4) % 2 === 0 ? -1 : 1;
            line[mid + side * 2] = 'S';
            line[mid + side * 3] = 'X';
          }
          rows.push(line.join(''));
        }
        return sprite(rows, PAL);
      }

      function buildFolderUrls() {
        const w = 28, h = 22;
        const back = Array.from({ length: h }, () => Array(w).fill('.'));
        const front = Array.from({ length: h }, () => Array(w).fill('.'));
        for (let y = 1; y < h - 1; y++) {
          for (let x = 1; x < w - 1; x++) {
            const inTab = y < 4 && x < 11;
            const inBody = y >= 4;
            if (!inTab && !inBody) continue;
            const isEdge =
              (y === 1 && x < 11) ||
              (y === 4 && x >= 11) ||
              y === h - 2 ||
              x === 1 ||
              x === w - 2 ||
              (y < 4 && x === 10);
            back[y][x] = isEdge ? 'X' : ((x + y) % 2 === 0 ? 'S' : 't');
          }
        }
        for (let y = 7; y < h - 1; y++) {
          for (let x = 1; x < w - 1; x++) {
            const isEdge = y === 7 || y === h - 2 || x === 1 || x === w - 2;
            if (isEdge) front[y][x] = 'X';
            else if (y === 8) front[y][x] = 'h';
            else front[y][x] = (x + y) % 2 === 0 ? 'S' : 't';
          }
        }
        // 1px soft shadow
        for (let y = 5; y < h; y++) {
          if (back[y][w - 2] !== '.') back[y][w - 1] = 'd';
          if (front[y][w - 2] !== '.') front[y][w - 1] = 'd';
        }
        for (let x = 2; x < w; x++) {
          back[h - 1][x] = 'd';
          front[h - 1][x] = 'd';
        }
        const fPal = { X: '#141414', S: '#2343c4', t: '#3b5be0', h: '#8da0f2', d: 'rgba(20,20,20,0.22)' };
        return {
          back: sprite(back.map((r) => r.join('')), fPal),
          front: sprite(front.map((r) => r.join('')), fPal)
        };
      }

      const coinUrl = sprite(COIN_ROWS);
      const cursorUrl = sprite(CURSOR_ROWS);
      const cursor2xUrl = sprite(CURSOR_ROWS, PAL, 2);
      const sparkleUrl = sprite(SPARKLE_ROWS);
      const catUrls = [sprite(CAT_A), sprite(CAT_B)];
      const dogUrls = [sprite(DOG_A), sprite(DOG_B)];
      const plantUrl = sprite(PLANT_ROWS);
      const folderUrls = buildFolderUrls();

      document.documentElement.style.setProperty('--px-cursor', `url(${cursor2xUrl}) 2 2`);
      document.getElementById('nav-coin-img').src = coinUrl;

      /* =================================================================
         POPULATE ME / STATS / SKILLS / WORK / TOOLS
         ================================================================= */
      document.getElementById('nav-brand').textContent = 'Serena Luna Halim';
      document.getElementById('hero-search-text').textContent = `${ME.name}'s portfolio`;
      document.getElementById('hero-hi').textContent = `hi, i'm ${ME.name} ✎`;
      document.getElementById('hero-subline').textContent = ME.subline;
      document.getElementById('about-copy').textContent = ME.about;
      const aboutPhoto = document.getElementById('about-photo');
      const aboutCaption = document.getElementById('about-photo-caption');
      if (ME.photo && aboutPhoto) {
        aboutPhoto.src = ME.photo;
        aboutPhoto.alt = `${ME.name} profile photo`;
      }
      if (aboutCaption) aboutCaption.textContent = `${ME.name}.jpeg`;
      document.getElementById('os-path').textContent = `C:\\${ME.name.toUpperCase()}\\WORK`;
      document.getElementById('os-count').textContent = `${WORK.length + 1} ITEMS`;
      document.getElementById('work-lead').textContent = `${WORK.length} playful builds. Each one does something you didn't expect. Hover a folder to peek, click to open.`;
      document.getElementById('contact-input').placeholder = `say hi to ${ME.name}…`;
      document.getElementById('contact-ig').textContent = `@${ME.instagram} ↗`;
      document.getElementById('contact-ig').href = `https://instagram.com/${ME.instagram}`;
      const contactLi = document.getElementById('contact-li');
      if (contactLi && ME.linkedin) contactLi.href = ME.linkedin;
      document.getElementById('contact-email').href = `mailto:${ME.email}`;
      document.getElementById('footer-copy').textContent = '© Serena Luna Halim · made with care and too much chocolate';

      // Wordmark tomato pixel heart
      const wmHeart = document.getElementById('wm-heart');
      const heartGrid = [
        '.XX.XX.',
        'XXXXXXX',
        'XXXXXXX',
        '.XXXXX.',
        '..XXX..',
        '...X...'
      ];
      heartGrid.forEach((row, y) => {
        [...row].forEach((ch, x) => {
          if (ch === 'X') {
            const r = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
            r.setAttribute('x', (x * 3.4).toFixed(1));
            r.setAttribute('y', (y * 3.4).toFixed(1));
            r.setAttribute('width', '3.6');
            r.setAttribute('height', '3.6');
            wmHeart.appendChild(r);
          }
        });
      });

      // Skill chips
      const skillChipsEl = document.getElementById('skill-chips');
      SKILLS.forEach((sk, i) => {
        const span = document.createElement('span');
        span.className = 'skill-chip';
        span.style.setProperty('--r', `${i % 2 === 0 ? -1.5 : 1.5}deg`);
        span.textContent = sk;
        skillChipsEl.appendChild(span);
      });

      // Stats cards
      const statsGrid = document.getElementById('stats-grid');
      const statInstances = [];
      STATS.forEach((st) => {
        const card = document.createElement('div');
        card.className = 'pxbox stat-card reveal';
        const blocks = Array.from({ length: 10 }, () => '<div class="xp-block"></div>').join('');
        card.innerHTML = `
          <div class="stat-top">
            <img src="${coinUrl}" width="32" height="32" class="px-img coin-spin" alt="" />
            <div class="stat-num">0</div>
          </div>
          <div class="stat-label">${st.label}</div>
          <div class="xp-bar">${blocks}</div>
        `;
        statsGrid.appendChild(card);
        statInstances.push({ card, st, numEl: card.querySelector('.stat-num'), blocks: [...card.querySelectorAll('.xp-block')], done: false });
      });

      // Marquee
      const marqueeTrack = document.getElementById('marquee-track');
      const marqueeUnit = SKILLS.map((s) => `<span class="marquee-item"><span>${s}</span><img src="${sparkleUrl}" width="18" height="18" class="px-img" alt="" /></span>`).join('');
      marqueeTrack.innerHTML = marqueeUnit + marqueeUnit + marqueeUnit;

      // Tools inventory
      const invRow = document.getElementById('inv-row');
      const invSlots = [];
      TOOLS.forEach((t, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'inv-slot';
        const badgeContent = t.svg
          ? t.svg
          : t.icon
            ? `<i class="${t.icon}" aria-hidden="true"></i>`
            : t.ab;
        btn.innerHTML = `
          <span class="inv-num">${idx + 1}</span>
          <span class="inv-badge">${badgeContent}</span>
          <div class="inv-tip"><strong>${t.name}</strong><span>${t.line}</span></div>
        `;
        btn.addEventListener('mouseenter', () => blip(440 + idx * 55, 'triangle', 0.045, 0.025));
        btn.addEventListener('click', () => {
          invSlots.forEach((s) => s.classList.remove('active'));
          btn.classList.add('active');
          blip(440 + idx * 55, 'triangle', 0.05, 0.03);
        });
        invRow.appendChild(btn);
        invSlots.push(btn);
      });

      /* =================================================================
         LANGUAGE SWITCHER (EN / ID)
         ================================================================= */
      const I18N = {
        en: {
          nav: ['Home', 'Work', 'About', 'Process', 'Contact'],
          fsNav: ['Work', 'About', 'Process', 'Contact'],
          fsClose: 'CLOSE',
          talk: "Let's talk ↗",
          search: `${ME.name}'s portfolio`,
          hi: `hi, i'm ${ME.name} ✎`,
          heroHeadline:
            'Exploring the intersection of <span class="u-word">technology<svg viewBox="0 0 100 16" preserveAspectRatio="none"><path pathLength="1" d="M2 10 Q50 3 98 11"></path></svg></span>, business, design, and innovation.',
          heroSubline: ME.subline,
          heroHint: 'psst… drag anything. stop moving and the pets dance',
          aboutKicker: 'ABOUT ME',
          aboutHeading:
            'Part analyst, part builder, powered by <span class="u-word">chocolate<svg viewBox="0 0 100 16" preserveAspectRatio="none"><path pathLength="1" d="M2 10 Q50 3 98 11"></path></svg></span>.<svg class="choc-icon" viewBox="0 0 36 36" aria-hidden="true"><rect x="6" y="4" width="24" height="28" rx="3" fill="#5c3317" stroke="#141414" stroke-width="2.2"/><rect x="9" y="7" width="8" height="5" rx="1" fill="#7c4724"/><rect x="19" y="7" width="8" height="5" rx="1" fill="#7c4724"/><rect x="9" y="14" width="8" height="5" rx="1" fill="#7c4724"/><rect x="19" y="14" width="8" height="5" rx="1" fill="#7c4724"/><path d="M5 19 L31 16 L31 32 Q31 33 29 33 L7 33 Q5 33 5 32 Z" fill="#2343c4" stroke="#141414" stroke-width="2"/><path d="M5 19 L14 23 L23 18 L31 21" fill="none" stroke="#fffdf7" stroke-width="1.8" stroke-linecap="round"/></svg>',
          aboutCopy: ME.about,
          journeyKicker: 'JOURNEY',
          journeyHeading:
            'Education &amp; <span class="u-word">experience<svg viewBox="0 0 100 16" preserveAspectRatio="none"><path pathLength="1" d="M2 10 Q50 3 98 11"></path></svg></span> path.',
          journeyItems: [
            {
              badge: 'EDUCATION',
              year: '2024 – Present',
              title: 'Universitas Pembangunan Nasional "Veteran" Yogyakarta',
              role: 'Undergraduate Student in Information Systems',
              desc: ''
            },
            {
              badge: 'ORGANIZATION',
              year: '2025',
              title: 'BEM KM Universitas Pembangunan Nasional "Veteran" Yogyakarta',
              role: 'Staff, Ministry of External Affairs',
              desc: ''
            },
            {
              badge: 'LEADERSHIP',
              year: '2026',
              title: 'HIMASISFO 8th Anniversary',
              role: 'Sponsorship Coordinator',
              desc: ''
            },
            {
              badge: 'COMPETITION',
              year: '2026',
              title: 'Veternity Beraksi Business Plan',
              role: 'Finalist — "Sibiko"',
              desc: 'Co-developed an AI-based two-way sign language interpreter business plan, financial projections, and Figma prototype.'
            }
          ],
          statsLabels: STATS.map((s) => s.label),
          workKicker: 'SELECTED WORK',
          workHeading:
            'My desktop. <span class="u-word">Open<svg viewBox="0 0 100 16" preserveAspectRatio="none"><path pathLength="1" d="M2 10 Q50 3 98 11"></path></svg></span> anything.',
          workLead: `${WORK.length} playful builds. Each one does something you didn't expect. Hover a folder to peek, click to open.`,
          osStatus: 'Ready.',
          osRight: 'all systems ready',
          processKicker: 'HOW I BUILD',
          processHeading:
            'Talk, sketch, build, <span class="u-word">launch.<svg viewBox="0 0 100 16" preserveAspectRatio="none"><path pathLength="1" d="M2 10 Q50 3 98 11"></path></svg></span>',
          processLead: 'Small steps, shared often. Then I polish it until it feels good.',
          steps: [
            { step: 'STEP 01', title: 'Understand', line: 'We start by talking about your goals, what you need, and the problems worth solving.' },
            { step: 'STEP 02', title: 'Analyze', line: 'I dig into the details, connect the dots, and turn your ideas into a clear direction.' },
            { step: 'STEP 03', title: 'Design & Build', line: 'I bring ideas to life through thoughtful designs and digital experiences that work.' },
            { step: 'STEP 04', title: 'Launch & Refine', line: 'We bring it to life, see how it works, and keep improving until it feels just right.' }
          ],
          toolsKicker: 'TOOLS',
          toolsHeading:
            "What's in my <span class=\"u-word\">inventory.<svg viewBox=\"0 0 100 16\" preserveAspectRatio=\"none\"><path pathLength=\"1\" d=\"M2 10 Q50 3 98 11\"></path></svg></span>",
          toolLines: TOOLS.map((t) => t.line),
          contactKicker: 'CONTACT',
          contactHeading:
            'Let\'s make something people <span class="u-word">want<svg viewBox="0 0 100 16" preserveAspectRatio="none"><path pathLength="1" d="M2 10 Q50 3 98 11"></path></svg></span> to touch.',
          contactPlaceholder: `say hi to ${ME.name}…`,
          contactEmail: 'email me ↗',
          footerCopy: '© Serena Luna Halim · made with care and too much chocolate'
        },
        id: {
          nav: ['Beranda', 'Karya', 'Tentang', 'Proses', 'Kontak'],
          fsNav: ['Karya', 'Tentang', 'Proses', 'Kontak'],
          fsClose: 'TUTUP',
          talk: 'Ayo ngobrol ↗',
          search: `portofolio ${ME.name}`,
          hi: `hai, aku ${ME.name} ✎`,
          heroHeadline:
            'Menjelajahi persimpangan <span class="u-word">teknologi<svg viewBox="0 0 100 16" preserveAspectRatio="none"><path pathLength="1" d="M2 10 Q50 3 98 11"></path></svg></span>, bisnis, desain, dan inovasi.',
          heroSubline:
            'Berfokus pada UI/UX Design, Business Analysis, System Analysis, Full-Stack Web & Mobile App Development.',
          heroHint: 'psst… geser apa saja. diam sebentar dan peliharaanku menari',
          aboutKicker: 'TENTANG SAYA',
          aboutHeading:
            'Separuh analis, separuh pembangun, ditenagai oleh <span class="u-word">cokelat<svg viewBox="0 0 100 16" preserveAspectRatio="none"><path pathLength="1" d="M2 10 Q50 3 98 11"></path></svg></span>.<svg class="choc-icon" viewBox="0 0 36 36" aria-hidden="true"><rect x="6" y="4" width="24" height="28" rx="3" fill="#5c3317" stroke="#141414" stroke-width="2.2"/><rect x="9" y="7" width="8" height="5" rx="1" fill="#7c4724"/><rect x="19" y="7" width="8" height="5" rx="1" fill="#7c4724"/><rect x="9" y="14" width="8" height="5" rx="1" fill="#7c4724"/><rect x="19" y="14" width="8" height="5" rx="1" fill="#7c4724"/><path d="M5 19 L31 16 L31 32 Q31 33 29 33 L7 33 Q5 33 5 32 Z" fill="#2343c4" stroke="#141414" stroke-width="2"/><path d="M5 19 L14 23 L23 18 L31 21" fill="none" stroke="#fffdf7" stroke-width="1.8" stroke-linecap="round"/></svg>',
          aboutCopy:
            "Hai, aku Luna, mahasiswa Sistem Informasi yang antusias pada Business Analysis dan inovasi digital. Saya senang memahami kebutuhan bisnis, mengidentifikasi masalah, serta menerjemahkan kebutuhan menjadi solusi digital yang bermakna. Dengan minat pada System Analysis, UI/UX Design, dan Mobile App Development, saya suka menjembatani tujuan bisnis, kebutuhan pengguna, dan teknologi.",
          journeyKicker: 'PERJALANAN',
          journeyHeading:
            'Jalur pendidikan &amp; <span class="u-word">pengalaman<svg viewBox="0 0 100 16" preserveAspectRatio="none"><path pathLength="1" d="M2 10 Q50 3 98 11"></path></svg></span>.',
          journeyItems: [
            {
              badge: 'PENDIDIKAN',
              year: '2024 – Sekarang',
              title: 'Universitas Pembangunan Nasional "Veteran" Yogyakarta',
              role: 'Mahasiswa S1 Sistem Informasi',
              desc: ''
            },
            {
              badge: 'ORGANISASI',
              year: '2025',
              title: 'BEM KM Universitas Pembangunan Nasional "Veteran" Yogyakarta',
              role: 'Staf Bidang Hubungan Luar',
              desc: ''
            },
            {
              badge: 'KEPANITIAAN',
              year: '2026',
              title: 'HIMASISFO 8th Anniversary',
              role: 'Koordinator Sponsorship',
              desc: ''
            },
            {
              badge: 'KOMPETISI',
              year: '2026',
              title: 'Veternity Beraksi Business Plan',
              role: 'Finalis — "Sibiko"',
              desc: 'Merancang rencana bisnis penerjemah bahasa isyarat berbasis AI, proyeksi keuangan, dan prototipe Figma.'
            }
          ],
          statsLabels: ['prototipe UI/UX', 'aplikasi web & mobile', 'proyek unggulan'],
          workKicker: 'KARYA PILIHAN',
          workHeading:
            'Desktop saya. <span class="u-word">Buka<svg viewBox="0 0 100 16" preserveAspectRatio="none"><path pathLength="1" d="M2 10 Q50 3 98 11"></path></svg></span> apa saja.',
          workLead: `${WORK.length} karya interaktif. Masing-masing punya kejutan. Arahkan ke folder untuk mengintip, klik untuk membuka.`,
          osStatus: 'Siap.',
          osRight: 'semua sistem siap',
          processKicker: 'CARA SAYA MEMBANGUN',
          processHeading:
            'Diskusi, sketsa, bangun, <span class="u-word">luncurkan.<svg viewBox="0 0 100 16" preserveAspectRatio="none"><path pathLength="1" d="M2 10 Q50 3 98 11"></path></svg></span>',
          processLead: 'Langkah kecil, dibagikan rutin. Lalu dipoles sampai terasa pas.',
          steps: [
            { step: 'LANGKAH 01', title: 'Pahami', line: 'Kita mulai dengan membahas tujuan, kebutuhan, dan masalah yang ingin diselesaikan.' },
            { step: 'LANGKAH 02', title: 'Analisis', line: 'Saya mendalami detail, menghubungkan informasi, dan mengubah ide menjadi arah yang jelas.' },
            { step: 'LANGKAH 03', title: 'Desain & Bangun', line: 'Saya mewujudkan ide melalui desain yang matang dan pengalaman digital yang berfungsi baik.' },
            { step: 'LANGKAH 04', title: 'Rilis & Sempurnakan', line: 'Kita luncurkan, evaluasi cara kerjanya, dan terus tingkatkan sampai terasa benar-benar pas.' }
          ],
          toolsKicker: 'ALAT & SKILL',
          toolsHeading:
            'Apa saja di <span class="u-word">inventori<svg viewBox="0 0 100 16" preserveAspectRatio="none"><path pathLength="1" d="M2 10 Q50 3 98 11"></path></svg></span> saya.',
          toolLines: [
            'Framework full-stack PHP untuk backend web yang terstruktur.',
            'Logika server-side dan pengembangan web dengan PHP native.',
            'Framework React untuk membangun aplikasi web modern & cepat.',
            'Membangun aplikasi mobile lintas platform yang mulus.',
            'Wireframing UI/UX, prototipe interaktif, dan design system.',
            'Merancang antarmuka web yang responsif dan interaktif.',
            'Styling UI responsif cepat dengan Bootstrap dan Tailwind CSS.',
            'Perancangan database relasional dan query terstruktur.',
            'Backend-as-a-service dengan Postgres dan autentikasi.',
            'Diagram alur sistem, BPMN 2.0, ERD, dan diagram UML.',
            'Penjadwalan proyek, WBS, dan perencanaan timeline CPM.',
            'Desain presentasi visual, aset branding, dan grafis cepat.',
            'Kontrol versi kode dan kolaborasi tim yang rapi.',
            'Pemetaan geospasial dan visualisasi area rawan bencana.'
          ],
          contactKicker: 'KONTAK',
          contactHeading:
            'Mari buat sesuatu yang orang <span class="u-word">ingin<svg viewBox="0 0 100 16" preserveAspectRatio="none"><path pathLength="1" d="M2 10 Q50 3 98 11"></path></svg></span> sentuh.',
          contactPlaceholder: `sapa ${ME.name}…`,
          contactEmail: 'kirim email ↗',
          footerCopy: '© Serena Luna Halim · dibuat dengan teliti dan banyak cokelat'
        }
      };

      const langBtn = document.getElementById('lang-btn');
      let currentLang = 'en';
      try {
        const saved = window.localStorage.getItem('portfolio_lang');
        if (saved === 'id' || saved === 'en') currentLang = saved;
      } catch {}

      function applyLanguage(lang) {
        const t = I18N[lang] || I18N.en;
        currentLang = lang;
        document.documentElement.lang = lang;

        document.querySelectorAll('#site-nav .nav-link').forEach((el, i) => {
          if (t.nav[i]) el.textContent = t.nav[i];
        });
        document.querySelectorAll('#fs-menu .fs-menu-link span:last-child').forEach((el, i) => {
          if (t.fsNav[i]) el.textContent = t.fsNav[i];
        });
        const fsClose = document.getElementById('fs-menu-close');
        if (fsClose) fsClose.textContent = t.fsClose;

        document.querySelectorAll('.talk-btn').forEach((el) => {
          el.textContent = t.talk;
        });

        document.getElementById('hero-search-text').textContent = t.search;
        document.getElementById('hero-hi').textContent = t.hi;
        document.getElementById('hero-headline').innerHTML = t.heroHeadline;
        document.getElementById('hero-subline').textContent = t.heroSubline;
        const heroHint = document.querySelector('.hero-hint');
        if (heroHint) heroHint.textContent = t.heroHint;

        const aboutKicker = document.querySelector('#about .kicker');
        if (aboutKicker) aboutKicker.textContent = t.aboutKicker;
        document.getElementById('about-heading').innerHTML = t.aboutHeading;
        document.getElementById('about-copy').textContent = t.aboutCopy;

        const journeyKicker = document.getElementById('journey-kicker');
        const journeyHeading = document.getElementById('journey-heading');
        if (journeyKicker) journeyKicker.textContent = t.journeyKicker;
        if (journeyHeading) journeyHeading.innerHTML = t.journeyHeading;
        document.querySelectorAll('#journey-track .journey-item').forEach((itemEl, i) => {
          const item = t.journeyItems && t.journeyItems[i];
          if (!item) return;
          const badge = itemEl.querySelector('.journey-badge');
          const year = itemEl.querySelector('.journey-year');
          const title = itemEl.querySelector('.journey-title');
          const role = itemEl.querySelector('.journey-role');
          const desc = itemEl.querySelector('.journey-desc');
          if (badge) badge.textContent = item.badge;
          if (year) year.textContent = item.year;
          if (title) title.textContent = item.title;
          if (role) role.textContent = item.role;
          if (desc) desc.textContent = item.desc;
        });

        statInstances.forEach((inst, i) => {
          const lbl = inst.card.querySelector('.stat-label');
          if (lbl && t.statsLabels[i]) lbl.textContent = t.statsLabels[i];
        });

        const workKicker = document.querySelector('#work .kicker');
        if (workKicker) workKicker.textContent = t.workKicker;
        const workHeading = document.querySelector('#work .sec-h2');
        if (workHeading) workHeading.innerHTML = t.workHeading;
        document.getElementById('work-lead').textContent = t.workLead;
        document.getElementById('os-status').textContent = t.osStatus;
        const osRight = document.querySelector('.os-statusbar span:last-child');
        if (osRight) osRight.textContent = t.osRight;

        const procKicker = document.querySelector('#process .kicker');
        if (procKicker) procKicker.textContent = t.processKicker;
        const procHeading = document.querySelector('#process .sec-h2');
        if (procHeading) procHeading.innerHTML = t.processHeading;
        const procLead = document.querySelector('#process .about-copy');
        if (procLead) procLead.textContent = t.processLead;

        document.querySelectorAll('#process .proc-card').forEach((card, i) => {
          const s = t.steps[i];
          if (!s) return;
          const stepEl = card.querySelector('.proc-step');
          const titleEl = card.querySelector('.proc-title');
          const lineEl = card.querySelector('.proc-line');
          if (stepEl) stepEl.textContent = s.step;
          if (titleEl) titleEl.textContent = s.title;
          if (lineEl) lineEl.textContent = s.line;
        });

        const toolsKicker = document.querySelector('#tools .kicker');
        if (toolsKicker) toolsKicker.textContent = t.toolsKicker;
        const toolsHeading = document.querySelector('#tools .sec-h2');
        if (toolsHeading) toolsHeading.innerHTML = t.toolsHeading;
        invSlots.forEach((slot, i) => {
          const tip = slot.querySelector('.inv-tip span');
          if (tip && t.toolLines[i]) tip.textContent = t.toolLines[i];
        });

        const contactKicker = document.querySelector('#contact .kicker');
        if (contactKicker) contactKicker.textContent = t.contactKicker;
        const contactHeading = document.querySelector('#contact .sec-h2');
        if (contactHeading) contactHeading.innerHTML = t.contactHeading;
        document.getElementById('contact-input').placeholder = t.contactPlaceholder;
        document.getElementById('contact-email').textContent = t.contactEmail;
        document.getElementById('footer-copy').textContent = t.footerCopy;

        if (langBtn) {
          langBtn.querySelectorAll('[data-lang]').forEach((sp) => {
            sp.classList.toggle('is-on', sp.dataset.lang === lang);
          });
        }
        try {
          window.localStorage.setItem('portfolio_lang', lang);
        } catch {}
      }

      if (langBtn) {
        langBtn.addEventListener('click', () => {
          const next = currentLang === 'en' ? 'id' : 'en';
          applyLanguage(next);
          blip(next === 'id' ? 660 : 520, 'triangle', 0.05, 0.03);
        });
      }
      if (currentLang !== 'en') applyLanguage(currentLang);

      window.addEventListener('keydown', (e) => {
        if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
        const n = parseInt(e.key, 10);
        if (n >= 1 && n <= TOOLS.length) {
          const rect = document.getElementById('tools').getBoundingClientRect();
          if (rect.top < window.innerHeight && rect.bottom > 0) {
            invSlots.forEach((s) => s.classList.remove('active'));
            invSlots[n - 1].classList.add('active');
            invSlots[n - 1].focus();
            blip(440 + (n - 1) * 55, 'triangle', 0.05, 0.03);
          }
        }
      });

      // Hidden coin sprites
      [document.getElementById('process-coin-btn'), document.getElementById('footer-coin-btn')].forEach((b) => {
        b.innerHTML = `<img src="${coinUrl}" width="22" height="22" class="px-img coin-spin" alt="" />`;
      });

      // Scroll meter blocks
      const smBar = document.getElementById('sm-bar');
      for (let i = 0; i < 10; i++) smBar.innerHTML += '<div class="sm-blk"></div>';

      /* =================================================================
         14 / COIN HUNT & TOAST & CONFETTI
         ================================================================= */
      const foundCoins = new Set();
      const toastEl = document.getElementById('toast');
      let toastTimer = null;
      function showToast(msg) {
        toastEl.textContent = msg;
        toastEl.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2400);
      }

      function launchConfetti() {
        if (reducedMotion) return;
        const cols = ['#2343c4', '#ff5a36', '#f5c542', '#141414', '#9fb2ff', '#3f7d5c'];
        const pieces = [];
        for (let i = 0; i < 70; i++) {
          const sq = document.createElement('div');
          sq.className = 'confetti-sq';
          sq.style.background = cols[i % cols.length];
          const x = window.innerWidth / 2;
          const y = window.innerHeight * 0.35;
          document.body.appendChild(sq);
          const angle = Math.random() * Math.PI * 2;
          const speed = 4 + Math.random() * 10;
          pieces.push({
            el: sq, x, y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 6,
            life: 0
          });
        }
        function tickConfetti() {
          let alive = false;
          for (const p of pieces) {
            p.life++;
            p.vy += 0.32;
            p.x += p.vx;
            p.y += p.vy;
            const sx = Math.round(p.x / 4) * 4;
            const sy = Math.round(p.y / 4) * 4;
            p.el.style.left = sx + 'px';
            p.el.style.top = sy + 'px';
            if (p.life < 95 && p.y < window.innerHeight + 20) alive = true;
            else p.el.remove();
          }
          if (alive) requestAnimationFrame(tickConfetti);
        }
        requestAnimationFrame(tickConfetti);
      }

      function collectCoin(id) {
        if (foundCoins.has(id)) return;
        foundCoins.add(id);
        const count = foundCoins.size;
        document.getElementById('nav-coin-text').textContent = `${count}/7`;
        document.getElementById('footer-coin-text').textContent = `you found ${count} of 7 coins`;
        const pill = document.getElementById('coin-pill');
        pill.classList.remove('hop');
        void pill.offsetWidth;
        pill.classList.add('hop');

        if (count === 7) {
          blip([523, 659, 784, 1047, 1319], 'square', 0.075, 0.045);
          showToast(`All 7 coins! ${ME.name} owes you a coffee ☕`);
          launchConfetti();
        } else {
          blip([784, 1047], 'square', 0.06, 0.04);
          showToast(`Coin found! ${7 - count} more hiding somewhere`);
        }
      }

      function spawnDroppedCoin(container, x, y, coinId) {
        if (foundCoins.has(coinId)) return;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'dropped-coin';
        btn.style.left = x + 'px';
        btn.style.top = y + 'px';
        btn.setAttribute('aria-label', 'Collect dropped coin');
        btn.innerHTML = `<img src="${coinUrl}" width="44" height="44" class="px-img coin-spin" alt="" />`;
        btn.addEventListener('click', () => {
          btn.classList.add('coin-collect-anim');
          collectCoin(coinId);
          setTimeout(() => btn.remove(), 380);
        });
        container.appendChild(btn);
      }

      document.getElementById('process-coin-btn').addEventListener('click', function () {
        this.classList.add('found');
        collectCoin('process');
      });
      document.getElementById('footer-coin-btn').addEventListener('click', function () {
        this.classList.add('found');
        collectCoin('footer');
      });

      /* =================================================================
         05a / WORDMARK DRAW-ON & HERO START
         ================================================================= */
      function startHero() {
        document.getElementById('site-nav').classList.add('in');
        if (reducedMotion) return;

        const strokes = [...document.querySelectorAll('.wm-stroke, .wm-swoosh')];
        const lengths = strokes.map((p) => p.getTotalLength());
        const total = lengths.reduce((a, b) => a + b, 0);
        let delay = 0;
        let maxEnd = 0;

        strokes.forEach((p, idx) => {
          const dur = (lengths[idx] / total) * 1.5;
          p.style.transition = `stroke-dashoffset ${dur.toFixed(3)}s cubic-bezier(0.5, 0, 0.3, 1) ${delay.toFixed(3)}s`;
          requestAnimationFrame(() => { p.style.strokeDashoffset = '0'; });
          maxEnd = Math.max(maxEnd, delay + dur);
          delay += dur * 0.85;
        });

        setTimeout(() => {
          document.getElementById('wm-heart').classList.add('pop');
          blip(880, 'square', 0.04, 0.03);
        }, maxEnd * 1000);

        setTimeout(() => {
          document.getElementById('hero-headline').classList.add('show');
          document.getElementById('hero-subline').classList.add('show');
        }, 900);

        popStickers();
      }

      /* =================================================================
         02 / LOADER
         ================================================================= */
      (function initLoader() {
        const loader = document.getElementById('loader');
        if (reducedMotion) {
          loader.remove();
          startHero();
          return;
        }
        const cols = window.innerWidth < 760 ? 8 : 16;
        const rows = Math.ceil(window.innerHeight / (window.innerWidth / cols)) + 1;
        const tilesEl = document.getElementById('loader-tiles');
        const tiles = [];
        for (let i = 0; i < cols * rows; i++) {
          const t = document.createElement('div');
          t.className = 'loader-tile';
          tilesEl.appendChild(t);
          tiles.push(t);
        }

        const typedEl = document.getElementById('loader-typed');
        const targetText = `${ME.name}'s portfolio`;
        let chIdx = 0;
        const typeTimer = setInterval(() => {
          chIdx++;
          typedEl.textContent = targetText.slice(0, chIdx);
          if (chIdx >= targetText.length) clearInterval(typeTimer);
        }, 45);

        const barEl = document.getElementById('loader-bar');
        const blocks = [];
        for (let i = 0; i < 10; i++) {
          const b = document.createElement('div');
          b.className = 'loader-block';
          barEl.appendChild(b);
          blocks.push(b);
        }

        let bIdx = 0;
        function nextBlock() {
          if (bIdx < blocks.length) {
            blocks[bIdx].classList.add('on');
            bIdx++;
            setTimeout(nextBlock, 85 + Math.random() * 80);
          } else {
            document.getElementById('loader-center').classList.add('fade-out');
            const shuffled = tiles.slice().sort(() => Math.random() - 0.5);
            shuffled.forEach((tile, i) => {
              setTimeout(() => tile.classList.add('gone'), (i / shuffled.length) * 450);
            });
            setTimeout(() => {
              loader.remove();
              startHero();
            }, 620);
          }
        }
        setTimeout(nextBlock, 120);
      })();

      /* =================================================================
         03 / NAV & FULLSCREEN MENU
         ================================================================= */
      const nav = document.getElementById('site-nav');
      const talkBtn = document.getElementById('nav-talk-btn');
      talkBtn.addEventListener('mousemove', (e) => {
        const r = talkBtn.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) * 0.25;
        const dy = (e.clientY - (r.top + r.height / 2)) * 0.25;
        talkBtn.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
      });
      talkBtn.addEventListener('mouseleave', () => { talkBtn.style.transform = ''; });

      const fsMenu = document.getElementById('fs-menu');
      function openFsMenu() {
        fsMenu.classList.add('open');
        fsMenu.setAttribute('aria-hidden', 'false');
        blip([440, 587], 'square', 0.045, 0.03);
      }
      function closeFsMenu() {
        fsMenu.classList.remove('open');
        fsMenu.setAttribute('aria-hidden', 'true');
      }
      document.getElementById('mobile-menu-btn').addEventListener('click', openFsMenu);
      document.getElementById('fs-menu-close').addEventListener('click', closeFsMenu);
      document.querySelectorAll('.fs-menu-link').forEach((a) => a.addEventListener('click', closeFsMenu));

      /* =================================================================
         05b / STICKERS
         ================================================================= */
      const heroEl = document.getElementById('hero');
      const stickerLayer = document.getElementById('sticker-layer');
      let flowerStage = 0;
      const flowerGrowthMsgs = ['a little water…', 'growing!', 'almost…'];
      let cursorPicked = false;

      const STICKER_SPECS = [
        { id: 'folder', w: 128, desk: [13, 26], tab: [10, 22], mob: [20, 25], tag: 'work.folder', src: folderUrls.back },
        { id: 'coin', w: 44, desk: [27, 16], tab: [24, 14], mob: [88, 72], tag: 'coin.png', src: coinUrl },
        { id: 'sparkle', w: 56, desk: [85, 22], tab: [86, 20], mob: [54, 22], tag: 'sparkle.png', src: sparkleUrl },
        { id: 'sparkle2', w: 32, desk: [91, 14], tab: [93, 13], mob: [91, 31], tag: 'sparkle-small.png', src: sparkleUrl },
        { id: 'cursor', w: 68, desk: [87, 50], tab: [90, 46], mob: [66, 76], tag: 'cursor.png · pick me up', src: cursorUrl },
        { id: 'flower', w: 54, desk: [11, 60], tab: [7, 54], mob: [11, 76], tag: 'flower.png · water me', src: buildFlowerUrl(0) },
        { id: 'plant', w: 100, desk: [16, 84], tab: [12, 82], mob: [38, 79], tag: 'plant.png', src: plantUrl },
        { id: 'menu', w: 96, desk: [84, 80], tab: [87, 80], mob: [78, 23], tag: 'menu.btn', isMenu: true }
      ];

      const stickers = [];
      function getViewportTier() {
        const w = window.innerWidth;
        if (w < 760) return { key: 'mob', scale: 0.6 };
        if (w <= 1200) return { key: 'tab', scale: 0.8 };
        return { key: 'desk', scale: 1 };
      }

      STICKER_SPECS.forEach((spec) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'sticker';
        btn.setAttribute('aria-label', spec.tag);
        if (spec.isMenu) {
          btn.innerHTML = `<span class="pxbtn">MENU</span>`;
        } else {
          btn.innerHTML = `<img src="${spec.src}" class="px-img" alt="" />`;
        }
        const figma = document.createElement('div');
        figma.className = 'sticker-figma';
        figma.innerHTML = `
          <span class="sf-handle sf-tl"></span><span class="sf-handle sf-tr"></span>
          <span class="sf-handle sf-bl"></span><span class="sf-handle sf-br"></span>
          <span class="sf-tag">${spec.tag}</span>
          <span class="sf-size">0 × 0</span>
        `;
        btn.appendChild(figma);
        stickerLayer.appendChild(btn);

        const st = {
          spec, el: btn, img: btn.querySelector('img'),
          x: 0, y: 0, vx: 0, vy: 0, tilt: 0,
          dragged: false, flying: false, dragging: false,
          sizeEl: figma.querySelector('.sf-size')
        };
        stickers.push(st);

        function updateSizeBadge() {
          const r = btn.getBoundingClientRect();
          st.sizeEl.textContent = `${Math.round(r.width)} × ${Math.round(r.height)}`;
        }
        btn.addEventListener('mouseenter', updateSizeBadge);
        btn.addEventListener('focus', updateSizeBadge);

        let startX = 0, startY = 0, lastX = 0, lastY = 0, moved = 0;
        btn.addEventListener('pointerdown', (e) => {
          ensureAudio();
          st.dragging = true;
          st.flying = false;
          st.dragged = true;
          moved = 0;
          btn.classList.add('dragging');
          btn.setPointerCapture(e.pointerId);
          startX = e.clientX;
          startY = e.clientY;
          lastX = e.clientX;
          lastY = e.clientY;
          st.vx = 0;
          st.vy = 0;
          updateSizeBadge();
        });
        btn.addEventListener('pointermove', (e) => {
          if (!st.dragging) return;
          const dx = e.clientX - lastX;
          const dy = e.clientY - lastY;
          moved = Math.hypot(e.clientX - startX, e.clientY - startY);
          st.x += dx;
          st.y += dy;
          st.vx = dx;
          st.vy = dy;
          st.tilt = Math.max(-18, Math.min(18, dx * 1.4));
          btn.style.left = st.x + 'px';
          btn.style.top = st.y + 'px';
          btn.style.setProperty('--tilt', st.tilt.toFixed(1) + 'deg');
          lastX = e.clientX;
          lastY = e.clientY;
        });
        btn.addEventListener('pointerup', (e) => {
          if (!st.dragging) return;
          st.dragging = false;
          btn.classList.remove('dragging');
          try { btn.releasePointerCapture(e.pointerId); } catch (_) {}
          if (moved < 5) {
            st.tilt = 0;
            btn.style.setProperty('--tilt', '0deg');
            handleStickerClick(st);
          } else {
            st.flying = true;
            blip(220, 'triangle', 0.04, 0.025);
          }
        });
      });

      function placeStickers(forceAll = false) {
        const tier = getViewportTier();
        const hw = heroEl.clientWidth;
        const hh = heroEl.clientHeight;
        stickers.forEach((st) => {
          const w = Math.round(st.spec.w * tier.scale);
          if (st.img) {
            st.img.style.width = w + 'px';
            st.img.style.height = 'auto';
          }
          if (forceAll || !st.dragged) {
            const [px, py] = st.spec[tier.key];
            st.x = (px / 100) * hw;
            st.y = Math.max(70, (py / 100) * hh);
            st.el.style.left = st.x + 'px';
            st.el.style.top = st.y + 'px';
          }
        });
      }
      placeStickers(true);
      window.addEventListener('resize', () => placeStickers(false));

      function popStickers() {
        if (reducedMotion) {
          stickers.forEach((st) => st.el.classList.add('ready'));
          return;
        }
        stickers.forEach((st, i) => {
          setTimeout(() => {
            st.el.classList.add('popped');
            blip(380 + i * 55, 'square', 0.035, 0.025);
            setTimeout(() => {
              st.el.classList.remove('popped');
              st.el.classList.add('ready');
            }, 380);
          }, 900 + i * 110);
        });
      }

      const cursorResetBtn = document.getElementById('cursor-reset-btn');
      cursorResetBtn.addEventListener('click', () => {
        cursorPicked = false;
        document.documentElement.classList.remove('using-px-cursor');
        cursorResetBtn.hidden = true;
        const cs = stickers.find((s) => s.spec.id === 'cursor');
        if (cs) cs.el.classList.remove('picked-cursor');
        blip(420, 'triangle', 0.04, 0.025);
      });

      function handleStickerClick(st) {
        const id = st.spec.id;
        if (id === 'folder') {
          blip(587, 'square', 0.05, 0.03);
          document.getElementById('work').scrollIntoView({ behavior: 'smooth' });
        } else if (id === 'coin') {
          collectCoin('hero-coin');
          st.el.style.transition = 'opacity 0.28s ease, transform 0.28s ease';
          st.el.style.opacity = '0';
          st.el.style.pointerEvents = 'none';
        } else if (id === 'sparkle' || id === 'sparkle2') {
          blip([659, 880, 1047], 'square', 0.04, 0.03);
          for (let i = 0; i < 8; i++) {
            const ang = (i / 8) * Math.PI * 2;
            const sp = document.createElement('img');
            sp.src = sparkleUrl;
            sp.className = 'px-img burst-sparkle';
            sp.style.left = st.x + 'px';
            sp.style.top = st.y + 'px';
            stickerLayer.appendChild(sp);
            requestAnimationFrame(() => {
              sp.style.transform = `translate(${Math.cos(ang) * 48}px, ${Math.sin(ang) * 48}px) scale(0.4)`;
              sp.style.opacity = '0';
            });
            setTimeout(() => sp.remove(), 480);
          }
        } else if (id === 'cursor') {
          cursorPicked = true;
          document.documentElement.classList.add('using-px-cursor');
          st.el.classList.add('picked-cursor');
          cursorResetBtn.hidden = false;
          blip([523, 784], 'square', 0.05, 0.03);
          showToast('You picked up the pixel cursor ↖');
        } else if (id === 'flower') {
          // Water drops
          for (let i = 0; i < 4; i++) {
            const d = document.createElement('div');
            d.className = 'water-drop';
            d.style.left = (st.x - 12 + i * 8) + 'px';
            d.style.top = (st.y - 28) + 'px';
            d.style.animationDelay = (i * 0.06) + 's';
            stickerLayer.appendChild(d);
            setTimeout(() => d.remove(), 550);
          }
          if (flowerStage < 4) {
            const oldBottom = st.el.getBoundingClientRect().bottom;
            flowerStage++;
            st.img.src = buildFlowerUrl(flowerStage);
            requestAnimationFrame(() => {
              const newBottom = st.el.getBoundingClientRect().bottom;
              st.y -= (newBottom - oldBottom);
              st.el.style.top = st.y + 'px';
            });
            blip(480 + flowerStage * 80, 'triangle', 0.06, 0.035);
            if (flowerStage < 4) {
              showToast(flowerGrowthMsgs[flowerStage - 1]);
            } else {
              showToast('She bloomed and dropped a coin!');
              spawnDroppedCoin(heroEl, st.x, st.y - 54, 'flower-bloom');
            }
          } else {
            blip(784, 'triangle', 0.05, 0.03);
            showToast('Fully grown. Look at her go 🌻');
          }
        } else if (id === 'plant') {
          st.el.classList.remove('wiggle');
          void st.el.offsetWidth;
          st.el.classList.add('wiggle');
          blip([330, 392], 'triangle', 0.045, 0.03);
        } else if (id === 'menu') {
          openFsMenu();
        }
      }

      // Hero mouse trail
      let lastTrail = 0;
      heroEl.addEventListener('mousemove', (e) => {
        if (reducedMotion || e.pointerType === 'touch') return;
        const now = performance.now();
        if (now - lastTrail < 70) return;
        lastTrail = now;
        const r = heroEl.getBoundingClientRect();
        const sp = document.createElement('img');
        sp.src = sparkleUrl;
        sp.className = 'px-img trail-sparkle';
        sp.style.left = (e.clientX - r.left) + 'px';
        sp.style.top = (e.clientY - r.top) + 'px';
        heroEl.appendChild(sp);
        setTimeout(() => sp.remove(), 800);
      });

      /* =================================================================
         05c / PETS & FIXED 60FPS LOOP
         ================================================================= */
      const catEl = document.getElementById('pet-cat');
      const dogEl = document.getElementById('pet-dog');
      const catImg = document.getElementById('cat-img');
      const dogImg = document.getElementById('dog-img');
      const catBubble = document.getElementById('cat-bubble');
      const dogBubble = document.getElementById('dog-bubble');
      const spotlight = document.getElementById('pet-spotlight');

      const CAT_SAY = ['meow!', 'mrrp?', 'purrrr', 'dance with me'];
      const DOG_SAY = ['woof!', 'arf arf', '*wags*', 'zoomies!'];
      const PARTY_NOTES = [523, 659, 784, 659, 587, 698, 880, 698, 523, 659, 784, 1047];

      const pets = {
        cat: { el: catEl, img: catImg, urls: catUrls, x: window.innerWidth * 0.42, dir: 1, frame: 0, walkStep: 0, hop: 0, flip: 1 },
        dog: { el: dogEl, img: dogImg, urls: dogUrls, x: window.innerWidth * 0.56, dir: -1, frame: 0, walkStep: 0, hop: 0, flip: 1 }
      };
      function sizePets() {
        const mob = window.innerWidth < 760;
        catImg.style.width = (mob ? 84 : 116) + 'px';
        dogImg.style.width = (mob ? 92 : 126) + 'px';
      }
      sizePets();
      window.addEventListener('resize', sizePets);
      catImg.src = catUrls[0];
      dogImg.src = dogUrls[0];

      let mouseInHero = false;
      let mouseHeroX = window.innerWidth * 0.5;
      let lastMoveTime = performance.now();
      let partySteps = 0;
      let firstPartyDone = false;
      let danceStep = 0;
      let danceBeat = 0;

      heroEl.addEventListener('mousemove', (e) => {
        mouseInHero = true;
        mouseHeroX = e.clientX;
        lastMoveTime = performance.now();
      });
      heroEl.addEventListener('mouseleave', () => { mouseInHero = false; });

      function showPetBubble(bubble, list) {
        bubble.textContent = list[Math.floor(Math.random() * list.length)];
        bubble.classList.add('show');
        clearTimeout(bubble._t);
        bubble._t = setTimeout(() => bubble.classList.remove('show'), 1800);
      }

      function startParty(who) {
        ensureAudio();
        partySteps = 330;
        if (who === 'cat') {
          showPetBubble(catBubble, CAT_SAY);
          blip([659, 880], 'square', 0.06, 0.04);
        } else {
          showPetBubble(dogBubble, DOG_SAY);
          blip([262, 330], 'square', 0.06, 0.04);
        }
        if (!firstPartyDone) {
          firstPartyDone = true;
          showToast('Dance party! 🎶');
          spawnDroppedCoin(heroEl, window.innerWidth / 2, heroEl.clientHeight - 150, 'pet-party');
        }
      }
      catEl.addEventListener('click', () => startParty('cat'));
      dogEl.addEventListener('click', () => startParty('dog'));

      function spawnMusicNote(color) {
        if (reducedMotion) return;
        const n = document.createElement('div');
        n.className = 'music-note';
        n.textContent = Math.random() > 0.5 ? '♪' : '♫';
        n.style.color = color;
        n.style.left = (window.innerWidth / 2 - 12 + (Math.random() * 24 - 12)) + 'px';
        n.style.setProperty('--dx', (Math.random() * 36 - 18).toFixed(0) + 'px');
        heroEl.appendChild(n);
        setTimeout(() => n.remove(), 1100);
      }

      function stepSimulation() {
        // 1. Sticker physics
        const hw = heroEl.clientWidth;
        const hh = heroEl.clientHeight;
        stickers.forEach((st) => {
          if (!st.flying) return;
          st.x += st.vx;
          st.y += st.vy;
          st.vx *= 0.92;
          st.vy *= 0.92;
          st.tilt *= 0.88;
          const halfW = st.el.offsetWidth / 2 || 30;
          const halfH = st.el.offsetHeight / 2 || 30;
          if (st.x < halfW) { st.x = halfW; st.vx = Math.abs(st.vx) * 0.6; }
          if (st.x > hw - halfW) { st.x = hw - halfW; st.vx = -Math.abs(st.vx) * 0.6; }
          if (st.y < 70 + halfH) { st.y = 70 + halfH; st.vy = Math.abs(st.vy) * 0.6; }
          if (st.y > hh - halfH) { st.y = hh - halfH; st.vy = -Math.abs(st.vy) * 0.6; }
          st.el.style.left = st.x + 'px';
          st.el.style.top = st.y + 'px';
          st.el.style.setProperty('--tilt', st.tilt.toFixed(1) + 'deg');
          if (Math.abs(st.vx) < 0.12 && Math.abs(st.vy) < 0.12) st.flying = false;
        });

        // 2. Pets
        const idle = !mouseInHero || (performance.now() - lastMoveTime > 2600);
        const partying = partySteps > 0;
        if (partying) partySteps--;
        const dancingMode = idle || partying;
        const center = hw / 2;
        const catW = catImg.offsetWidth || 100;
        const dogW = dogImg.offsetWidth || 110;

        let catTarget, dogTarget;
        if (dancingMode) {
          catTarget = center - catW - 6;
          dogTarget = center + 6;
        } else {
          catTarget = mouseHeroX - catW / 2;
          const side = pets.cat.x < catTarget ? -1 : 1;
          dogTarget = catTarget + side * (catW + 24);
        }
        catTarget = Math.max(8, Math.min(hw - catW - 8, catTarget));
        dogTarget = Math.max(8, Math.min(hw - dogW - 8, dogTarget));

        let bothArrived = true;
        ['cat', 'dog'].forEach((k) => {
          const p = pets[k];
          const target = k === 'cat' ? catTarget : dogTarget;
          const diff = target - p.x;
          const dist = Math.abs(diff);
          if (dist > 2) {
            bothArrived = false;
            const spd = Math.min(dist * 0.05 + 1.2, 3.4);
            p.x += Math.sign(diff) * spd;
            p.dir = diff >= 0 ? 1 : -1;
            p.walkStep++;
            if (p.walkStep % 9 === 0) {
              p.frame = 1 - p.frame;
              p.img.src = p.urls[p.frame];
            }
            p.hop = 0;
          } else if (dancingMode) {
            p.dir = k === 'cat' ? 1 : -1;
          }
        });

        if (dancingMode && bothArrived) {
          spotlight.classList.add('on');
          const beatInterval = partying ? 14 : 20;
          danceStep++;
          if (danceStep >= beatInterval) {
            danceStep = 0;
            danceBeat++;
            const hopH = partying ? 22 : 12;
            pets.cat.hop = danceBeat % 2 === 1 ? -Math.round(hopH / 4) * 4 : 0;
            pets.dog.hop = danceBeat % 2 === 0 ? -Math.round(hopH / 4) * 4 : 0;
            pets.cat.frame = 1 - pets.cat.frame;
            pets.dog.frame = 1 - pets.dog.frame;
            pets.cat.img.src = pets.cat.urls[pets.cat.frame];
            pets.dog.img.src = pets.dog.urls[pets.dog.frame];
            if (danceBeat % 8 === 0) {
              pets.cat.flip = -pets.cat.flip;
              pets.dog.flip = -pets.dog.flip;
            } else {
              pets.cat.flip = 1;
              pets.dog.flip = 1;
            }
            if (partying) {
              blip(PARTY_NOTES[(danceBeat - 1) % PARTY_NOTES.length], 'square', 0.06, 0.032);
              spawnMusicNote(danceBeat % 2 === 0 ? '#2343c4' : '#ff5a36');
            } else if (danceBeat % 2 === 0) {
              spawnMusicNote(danceBeat % 4 === 0 ? '#2343c4' : '#ff5a36');
            }
          }
        } else {
          spotlight.classList.remove('on');
          pets.cat.hop = 0;
          pets.dog.hop = 0;
          pets.cat.flip = 1;
          pets.dog.flip = 1;
        }

        ['cat', 'dog'].forEach((k) => {
          const p = pets[k];
          p.el.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.hop}px, 0) scaleX(${p.dir * p.flip})`;
          const bub = k === 'cat' ? catBubble : dogBubble;
          bub.style.transform = `translateX(-50%) scaleX(${p.dir * p.flip})`;
        });
      }

      let lastTs = performance.now();
      let acc = 0;
      const STEP = 1000 / 60;
      function loop(now) {
        acc += Math.min(80, now - lastTs);
        lastTs = now;
        while (acc >= STEP) {
          stepSimulation();
          acc -= STEP;
        }
        requestAnimationFrame(loop);
      }
      requestAnimationFrame(loop);

      /* =================================================================
         07 / ABOUT DOODLE SCROLL-DRAW & MUG CLICK
         ================================================================= */
      const doodleCard = document.getElementById('doodle-card');
      const pencilLines = [...document.querySelectorAll('.pencil-line')];
      document.getElementById('mug-btn').addEventListener('click', () => {
        ensureAudio();
        blip([523, 392], 'triangle', 0.055, 0.035);
        showToast('Sip. ☕');
        const r = doodleCard.getBoundingClientRect();
        spawnDroppedCoin(doodleCard, r.width * 0.72, r.height * 0.34, 'mug');
      });

      /* =================================================================
         10 / PIXEL DESKTOP FOLDERS & WINDOWS
         ================================================================= */
      const osGrid = document.getElementById('os-grid');
      const osStatus = document.getElementById('os-status');
      const winLayer = document.getElementById('win-layer');
      const openWindows = [];
      let topZ = 6000;

      function getWorkLine(item) {
        return currentLang === 'id' && item.lineId ? item.lineId : item.line;
      }

      WORK.forEach((item) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'folder-btn';
        const thumbMarkup = item.video
          ? `<video src="${item.video}#t=0.5" muted playsinline preload="metadata"></video>`
          : `<img src="${item.image}" alt="${item.name} thumbnail" />`;
        btn.innerHTML = `
          <div class="folder-icon">
            <img src="${folderUrls.back}" class="px-img folder-layer" alt="" />
            <div class="folder-thumb-wrap">${thumbMarkup}</div>
            <img src="${folderUrls.front}" class="px-img folder-layer folder-front" alt="" />
          </div>
          <span class="folder-name">${item.name}${item.demo ? ' (demo)' : ''}</span>
        `;
        btn.addEventListener('mouseenter', () => {
          osStatus.textContent = getWorkLine(item);
          blip(540, 'triangle', 0.03, 0.015);
        });
        btn.addEventListener('mouseleave', () => { osStatus.textContent = I18N[currentLang]?.osStatus || 'Ready.'; });
        btn.addEventListener('click', () => openProjectWindow(item, btn));
        osGrid.appendChild(btn);
      });

      // secret.txt folder
      const secretBtn = document.createElement('button');
      secretBtn.type = 'button';
      secretBtn.className = 'folder-btn';
      secretBtn.innerHTML = `
        <div class="folder-icon">
          <img src="${folderUrls.back}" class="px-img folder-layer" alt="" />
          <div class="secret-inner"></div>
          <img src="${folderUrls.front}" class="px-img folder-layer folder-front" alt="" />
        </div>
        <span class="folder-name">secret.txt</span>
      `;
      secretBtn.addEventListener('mouseenter', () => {
        osStatus.textContent = currentLang === 'id' ? 'Apa ya isi di dalam secret.txt?' : 'What could be inside secret.txt?';
        blip(540, 'triangle', 0.03, 0.015);
      });
      secretBtn.addEventListener('mouseleave', () => { osStatus.textContent = I18N[currentLang]?.osStatus || 'Ready.'; });
      secretBtn.addEventListener('click', () => openSecretWindow(secretBtn));
      osGrid.appendChild(secretBtn);

      function makeDraggableWindow(win, originBtn) {
        if (openWindows.length >= 3) {
          closeWindow(openWindows[0]);
        }
        const offset = openWindows.length * 28;
        win.style.zIndex = ++topZ;
        win.style.marginLeft = offset + 'px';
        win.style.marginTop = offset + 'px';
        if (originBtn) {
          const r = originBtn.getBoundingClientRect();
          const ox = r.left + r.width / 2 - window.innerWidth / 2;
          const oy = r.top + r.height / 2 - window.innerHeight / 2;
          win.style.transformOrigin = `calc(50% + ${ox}px) calc(50% + ${oy}px)`;
        }
        winLayer.appendChild(win);
        openWindows.push(win);
        requestAnimationFrame(() => win.classList.add('open'));
        blip([440, 659], 'square', 0.045, 0.03);

        win.addEventListener('pointerdown', () => { win.style.zIndex = ++topZ; });

        const bar = win.querySelector('.app-win-bar');
        let drag = false, sx = 0, sy = 0, curX = offset, curY = offset;
        bar.addEventListener('pointerdown', (e) => {
          if (e.target.closest('.win-close-x')) return;
          drag = true;
          bar.setPointerCapture(e.pointerId);
          sx = e.clientX;
          sy = e.clientY;
        });
        bar.addEventListener('pointermove', (e) => {
          if (!drag) return;
          const nx = Math.round((curX + e.clientX - sx) / 4) * 4;
          const ny = Math.round((curY + e.clientY - sy) / 4) * 4;
          win.style.marginLeft = nx + 'px';
          win.style.marginTop = ny + 'px';
        });
        bar.addEventListener('pointerup', (e) => {
          if (!drag) return;
          drag = false;
          curX = parseInt(win.style.marginLeft, 10) || 0;
          curY = parseInt(win.style.marginTop, 10) || 0;
          try { bar.releasePointerCapture(e.pointerId); } catch (_) {}
        });
      }

      function closeWindow(win) {
        const vid = win.querySelector('video');
        if (vid) vid.pause();
        const idx = openWindows.indexOf(win);
        if (idx > -1) openWindows.splice(idx, 1);
        win.classList.remove('open');
        win.classList.add('closing');
        blip([523, 392], 'square', 0.04, 0.025);
        setTimeout(() => win.remove(), 190);
      }

      function openProjectWindow(item, originBtn) {
        const isId = currentLang === 'id';
        const win = document.createElement('div');
        win.className = 'pxbox app-win';
        win.setAttribute('role', 'dialog');
        win.setAttribute('aria-label', item.name);
        const linkBtn = item.link && item.link !== '#'
          ? `<a href="${item.link}" target="_blank" rel="noopener" class="pxbtn">${isId ? 'Buka ↗' : 'Open it ↗'}</a>`
          : '';
        const githubBtn = item.github
          ? `<a href="${item.github}" target="_blank" rel="noopener" class="pxbtn is-ghost">GitHub ↗</a>`
          : '';
        const mediaMarkup = item.video
          ? `<video src="${item.video}" controls autoplay loop muted playsinline></video>`
          : item.embed
            ? `<iframe src="${item.embed}" title="${item.name} prototype" allowfullscreen loading="lazy"></iframe>`
            : `<img src="${item.image}" alt="${item.name} screenshot" />`;
        win.innerHTML = `
          <div class="app-win-bar">
            <span class="app-win-title">${item.name.toUpperCase()}.EXE ${item.demo ? '<span class="demo-tag">DEMO</span>' : ''}</span>
            <button type="button" class="win-close-x" aria-label="Close window">x</button>
          </div>
          <div class="win-media">
            <div class="win-mini-loader">
              <span>${isId ? 'MEMUAT' : 'LOADING'}</span>
              <div class="win-mini-bar">${'<div class="win-mini-blk"></div>'.repeat(8)}</div>
            </div>
            ${mediaMarkup}
          </div>
          <div class="win-body">
            <h3>${item.name}</h3>
            <p>${getWorkLine(item)}</p>
            <div class="win-actions">
              ${linkBtn}
              ${githubBtn}
              <button type="button" class="pxbtn is-ghost win-close-btn">${isId ? 'TUTUP' : 'CLOSE'}</button>
            </div>
          </div>
        `;
        win.querySelector('.win-close-x').addEventListener('click', () => closeWindow(win));
        win.querySelector('.win-close-btn').addEventListener('click', () => closeWindow(win));
        makeDraggableWindow(win, originBtn);

        const blks = [...win.querySelectorAll('.win-mini-blk')];
        const mediaEl = win.querySelector('.win-media img, .win-media video, .win-media iframe');
        const miniLoader = win.querySelector('.win-mini-loader');
        blks.forEach((b, i) => {
          setTimeout(() => b.classList.add('on'), i * 35);
        });
        setTimeout(() => {
          if (mediaEl) mediaEl.classList.add('loaded');
          miniLoader.style.display = 'none';
        }, 320);
      }

      function openSecretWindow(originBtn) {
        const isId = currentLang === 'id';
        const win = document.createElement('div');
        win.className = 'pxbox app-win';
        win.setAttribute('role', 'dialog');
        win.setAttribute('aria-label', 'SECRET.TXT');
        const alreadyFound = foundCoins.has('secret');
        win.innerHTML = `
          <div class="app-win-bar">
            <span class="app-win-title">SECRET.TXT</span>
            <button type="button" class="win-close-x" aria-label="Close window">x</button>
          </div>
          <div class="secret-win-body">
            <div class="secret-win-note">${isId ? 'psst… ada koin<br />bersembunyi di sini' : 'psst… a coin was<br />hiding in here'}</div>
            ${alreadyFound ? `<div style="font-family:var(--font-px);font-size:12px;color:var(--muted);">${isId ? 'Sudah diambil!' : 'Already collected!'}</div>` : `<button type="button" class="hidden-coin-btn secret-coin" aria-label="Collect secret coin"><img src="${coinUrl}" width="44" height="44" class="px-img coin-spin" alt="" /></button>`}
            <button type="button" class="pxbtn is-ghost win-close-btn">${isId ? 'TUTUP' : 'CLOSE'}</button>
          </div>
        `;
        win.querySelector('.win-close-x').addEventListener('click', () => closeWindow(win));
        win.querySelector('.win-close-btn').addEventListener('click', () => closeWindow(win));
        const sc = win.querySelector('.secret-coin');
        if (sc) {
          sc.addEventListener('click', () => {
            sc.classList.add('found');
            collectCoin('secret');
          });
        }
        makeDraggableWindow(win, originBtn);
      }

      window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          if (fsMenu.classList.contains('open')) closeFsMenu();
          else if (openWindows.length) closeWindow(openWindows[openWindows.length - 1]);
        }
      });

      /* =================================================================
         13 / CONTACT FORM (Web3Forms -> Inbox)
         ================================================================= */
      const contactForm = document.getElementById('contact-form');
      const contactInput = document.getElementById('contact-input');
      const contactSubmitBtn = contactForm.querySelector('button[type="submit"]');
      let isSending = false;

      contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (isSending) return;

        const val = contactInput.value.trim();
        if (!val) {
          showToast(currentLang === 'id' ? 'Tulis pesan dulu ya!' : 'Write a message first!');
          contactInput.focus();
          return;
        }

        isSending = true;
        const originalText = contactSubmitBtn.textContent;
        contactSubmitBtn.disabled = true;
        contactSubmitBtn.textContent = currentLang === 'id' ? 'Mengirim…' : 'Sending…';

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 10000);

        try {
          const formData = new FormData();
          formData.append('access_key', 'abb4b2aa-b93f-4d61-983e-3b09476cd0b3');
          formData.append('subject', `New message from Portfolio (${ME.name})`);
          formData.append('message', val);

          const res = await fetch('https://api.web3forms.com/submit', {
            method: 'POST',
            body: formData,
            signal: controller.signal
          });
          const data = await res.json();
          if (!res.ok || !data.success) throw new Error(data.message || 'Request failed');
          blip([523, 659, 784], 'triangle', 0.055, 0.035);
          contactInput.value = '';
          showToast(currentLang === 'id' ? 'Pesan terkirim ke email!' : 'Message sent!');
        } catch (err) {
          const isTimeout = err && err.name === 'AbortError';
          showToast(
            isTimeout
              ? (currentLang === 'id' ? 'Waktu habis (timeout). Cek koneksi lalu coba lagi.' : 'Request timed out. Check your connection and try again.')
              : (currentLang === 'id' ? 'Gagal mengirim. Coba lagi atau klik email me.' : 'Failed to send. Try again or click email me.')
          );
        } finally {
          clearTimeout(timeoutId);
          isSending = false;
          contactSubmitBtn.disabled = false;
          contactSubmitBtn.textContent = I18N[currentLang]?.talk || originalText;
        }
      });

      /* =================================================================
         15 / SCROLL REVEALS, DOODLE, COUNTERS, ARROWS, SCROLL METER
         ================================================================= */
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          el.classList.add('is-revealed');
          if (el === skillChipsEl || el.contains(skillChipsEl)) {
            [...skillChipsEl.children].forEach((ch, idx) => {
              setTimeout(() => ch.classList.add('circled'), idx * 90);
            });
          }
          const stat = statInstances.find((s) => s.card === el);
          if (stat && !stat.done) {
            stat.done = true;
            let tick = 0;
            const totalTicks = 28;
            const timer = setInterval(() => {
              tick++;
              const cur = Math.round((tick / totalTicks) * stat.st.n);
              stat.numEl.textContent = cur + (tick === totalTicks ? stat.st.suffix : '');
              const filled = Math.round((tick / totalTicks) * 10);
              stat.blocks.forEach((b, bi) => { if (bi < filled) b.classList.add('on'); });
              if (tick >= totalTicks) clearInterval(timer);
            }, 40);
          }
          if (el.closest('#process')) {
            document.getElementById('process-wrap').classList.add('arrows-on');
          }
          io.unobserve(el);
        });
      }, { threshold: 0.2 });

      document.querySelectorAll('.reveal').forEach((el, idx) => {
        el.style.transitionDelay = ((idx % 4) * 0.08).toFixed(2) + 's';
        io.observe(el);
      });

      const scrollMeter = document.getElementById('scroll-meter');
      const smPct = document.getElementById('sm-pct');
      const smBlocks = [...smBar.querySelectorAll('.sm-blk')];

      const navLinks = [...document.querySelectorAll('#site-nav .nav-link')];
      const navTargets = navLinks
        .map((link) => {
          const id = (link.getAttribute('href') || '').replace('#', '');
          const sec = id ? document.getElementById(id) : null;
          return sec ? { link, sec } : null;
        })
        .filter(Boolean);

      function setActiveNav(activeLink) {
        navLinks.forEach((l) => l.classList.toggle('is-active', l === activeLink));
      }

      navLinks.forEach((link) => {
        link.addEventListener('click', () => setActiveNav(link));
      });

      function onScroll() {
        const sy = window.scrollY;
        nav.classList.toggle('scrolled', sy > 30);

        if (navTargets.length) {
          const probe = sy + 160;
          let current = navTargets[0];
          let bestTop = -Infinity;
          for (const item of navTargets) {
            const top = item.sec.offsetTop;
            if (top <= probe && top > bestTop) {
              bestTop = top;
              current = item;
            }
          }
          if (window.innerHeight + sy >= document.documentElement.scrollHeight - 40) {
            current = navTargets[navTargets.length - 1];
          }
          setActiveNav(current.link);
        }

        const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const pct = Math.min(100, Math.max(0, Math.round((sy / maxScroll) * 100)));
        scrollMeter.classList.toggle('show', sy > heroEl.offsetHeight * 0.65);
        smPct.textContent = pct + '%';
        const onCount = Math.round((pct / 100) * 10);
        smBlocks.forEach((b, i) => b.classList.toggle('on', i < onCount));

        // Scroll-draw about doodle
        if (!reducedMotion) {
          const dr = doodleCard.getBoundingClientRect();
          const vh = window.innerHeight;
          const prog = Math.max(0, Math.min(1, (vh - dr.top) / (vh * 0.85)));
          const n = pencilLines.length;
          pencilLines.forEach((line, idx) => {
            const start = (idx / n) * 0.65;
            const span = 0.35;
            const local = Math.max(0, Math.min(1, (prog - start) / span));
            line.style.strokeDashoffset = (1 - local).toFixed(3);
          });
          doodleCard.classList.toggle('finished', prog >= 0.98);
        }
      }
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
}

