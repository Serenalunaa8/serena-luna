export const PORTFOLIO_HTML = `  <!-- Subtle Paper Grain -->
  <svg class="paper-grain" aria-hidden="true">
    <filter id="paper-noise">
      <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" stitchTiles="stitch"></feTurbulence>
    </filter>
    <rect width="100%" height="100%" filter="url(#paper-noise)"></rect>
  </svg>

  <!-- 02 / LOADER -->
  <div id="loader" aria-hidden="true">
    <div class="loader-tiles" id="loader-tiles"></div>
    <div class="loader-center" id="loader-center">
      <div class="pill loader-pill">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="M20 20l-3.5-3.5"></path></svg>
        <span id="loader-typed"></span><span class="loader-caret"></span>
      </div>
      <div class="loader-label">LOADING</div>
      <div class="pxbox loader-bar" id="loader-bar"></div>
    </div>
  </div>

  <!-- 03 / NAV -->
  <header id="site-nav">
    <a href="#hero" class="nav-brand" id="nav-brand">Serena Luna Halim</a>
    <nav class="nav-links" aria-label="Primary">
      <a href="#hero" class="nav-link is-active">Home</a>
      <a href="#work" class="nav-link">Work</a>
      <a href="#about" class="nav-link">About</a>
      <a href="#process" class="nav-link">Process</a>
      <a href="#contact" class="nav-link">Contact</a>
    </nav>
    <div class="nav-actions">
      <div class="pill coin-pill" id="coin-pill" aria-live="polite">
        <img id="nav-coin-img" class="px-img coin-spin" width="18" height="18" alt>
        <span id="nav-coin-text">0/7</span>
      </div>
      <button type="button" class="lang-btn" id="lang-btn" aria-label="Switch language (EN / ID)" title="Switch language">
        <span data-lang="en" class="is-on">EN</span><span class="lang-sep">/</span><span data-lang="id">ID</span>
      </button>
      <button type="button" class="round-btn" id="sound-btn" aria-label="Toggle sound" title="Toggle sound">♪</button>
      <button type="button" class="round-btn" id="cursor-reset-btn" aria-label="Put pixel cursor back" title="Put pixel cursor back" hidden>↖</button>
      <a href="#contact" class="talk-btn" id="nav-talk-btn">Let&#39;s talk ↗</a>
      <button type="button" class="pxbtn nav-mobile-menu" id="mobile-menu-btn">MENU</button>
    </div>
  </header>

  <!-- Full-Screen Mobile / Sticker Menu -->
  <div id="fs-menu" role="dialog" aria-modal="true" aria-label="Site navigation" aria-hidden="true">
    <button type="button" class="pxbtn is-ghost" id="fs-menu-close">CLOSE</button>
    <ul class="fs-menu-list">
      <li class="fs-menu-item" style="transition-delay:0.06s"><a href="#work" class="fs-menu-link"><span class="fs-menu-num">01</span><span>Work</span></a></li>
      <li class="fs-menu-item" style="transition-delay:0.12s"><a href="#about" class="fs-menu-link"><span class="fs-menu-num">02</span><span>About</span></a></li>
      <li class="fs-menu-item" style="transition-delay:0.18s"><a href="#process" class="fs-menu-link"><span class="fs-menu-num">03</span><span>Process</span></a></li>
      <li class="fs-menu-item" style="transition-delay:0.24s"><a href="#contact" class="fs-menu-link"><span class="fs-menu-num">04</span><span>Contact</span></a></li>
    </ul>
  </div>

  <!-- Toast -->
  <div id="toast" class="pxbox" role="status" aria-live="polite"></div>

  <!-- Scroll Meter -->
  <div id="scroll-meter" class="pxbox" aria-hidden="true">
    <span id="sm-pct">0%</span>
    <div class="sm-bar" id="sm-bar"></div>
  </div>

  <!-- =================================================================
       05 / HERO
       ================================================================= -->
  <main>
    <section id="hero">
      <div class="pill hero-search">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="M20 20l-3.5-3.5"></path></svg>
        <span id="hero-search-text">luna&#39;s portfolio</span>
      </div>

      <div class="hero-center">
        <div class="hero-hi" id="hero-hi">hi, i&#39;m luna ✎</div>

        <!-- 05a / Hand-lettered "portfolio" SVG wordmark -->
        <svg class="wordmark-svg" id="wordmark-svg" viewBox="0 0 420 170" role="img" aria-label="Hand-lettered portfolio wordmark with a red pixel heart and blue signature swoosh">
          <defs>
            <filter id="marker">
              <feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="2" seed="7" result="noise"></feTurbulence>
              <feDisplacementMap in="SourceGraphic" in2="noise" scale="2"></feDisplacementMap>
            </filter>
          </defs>
          <g filter="url(#marker)">
            <path class="wm-stroke" pathLength="1" d="M16 62 L18 150"></path>
            <path class="wm-stroke" pathLength="1" d="M17 70 C32 54 56 58 56 80 C56 102 34 110 18 100"></path>
            <path class="wm-stroke" pathLength="1" d="M87 53 C106 53 108 100 87 101 C66 102 66 53 87 53"></path>
            <path class="wm-stroke" pathLength="1" d="M126 69 L127 115"></path>
            <path class="wm-stroke" pathLength="1" d="M127 85 C132 71 144 65 156 70"></path>
            <path class="wm-stroke" pathLength="1" d="M176 28 L177 96 Q178 106 192 102"></path>
            <path class="wm-stroke" pathLength="1" d="M164 56 L194 54"></path>
            <path class="wm-stroke" pathLength="1" d="M234 40 C228 30 214 32 213 48 L214 116"></path>
            <path class="wm-stroke" pathLength="1" d="M200 68 L228 66"></path>
            <path class="wm-stroke" pathLength="1" d="M264 51 C283 51 286 98 264 99 C243 100 242 51 264 51"></path>
            <path class="wm-stroke" pathLength="1" d="M304 29 L305 101 Q306 113 316 109"></path>
            <path class="wm-stroke" pathLength="1" d="M330 59 L331 103"></path>
            <path class="wm-stroke" pathLength="1" d="M364 64 C383 64 386 112 364 113 C343 114 342 64 364 64"></path>
          </g>
          <path class="wm-swoosh" pathLength="1" d="M388 104 C412 118 404 148 360 152 C280 162 150 156 36 142"></path>
          <g transform="translate(319 31)">
            <g class="wm-heart" id="wm-heart" fill="#ff5a36"></g>
          </g>
        </svg>

        <h1 class="hero-headline" id="hero-headline">
          Exploring the intersection of
          <span class="u-word">technology<svg viewBox="0 0 100 16" preserveAspectRatio="none"><path pathLength="1" d="M2 10 Q50 3 98 11"></path></svg></span>,
          business, design, and innovation.
        </h1>
        <p class="hero-subline" id="hero-subline">
          Interested in UI/UX Design, Business Analysis, System Analysis, Full-Stack Web &amp; Mobile App Development.
        </p>
      </div>

      <!-- 05b / Sticker Stage -->
      <div id="sticker-layer"></div>

      <!-- 05c / Pet Stage -->
      <div class="pet-spotlight" id="pet-spotlight" aria-hidden="true"></div>
      <button type="button" class="pet-btn" id="pet-cat" aria-label="Pixel cat. Click for a dance party">
        <div class="pxbox pet-bubble" id="cat-bubble"></div>
        <img id="cat-img" class="px-img" alt="Pixel cat">
      </button>
      <button type="button" class="pet-btn" id="pet-dog" aria-label="Pixel dog. Click for a dance party">
        <div class="pxbox pet-bubble" id="dog-bubble"></div>
        <img id="dog-img" class="px-img" alt="Pixel dog">
      </button>

      <div class="hero-hint">psst… drag anything. stop moving and the pets dance</div>
    </section>

    <!-- =================================================================
         07 / ABOUT
         ================================================================= -->
    <section id="about" class="band">
      <div class="wrap about-grid">
        <div class="about-photo-card reveal">
          <figure class="about-photo-frame" aria-label="Profile photo">
            <span class="about-photo-tape" aria-hidden="true"></span>
            <img id="about-photo" src="/images/foto_profil.jpeg" alt="Profile photo" />
            <figcaption id="about-photo-caption">luna.jpeg</figcaption>
          </figure>
        </div>

        <div class="reveal">
          <div class="kicker">ABOUT ME</div>
          <h2 class="sec-h2" id="about-heading">
            Part analyst, part builder, powered by <span class="u-word">chocolate<svg viewBox="0 0 100 16" preserveAspectRatio="none"><path pathLength="1" d="M2 10 Q50 3 98 11"></path></svg></span>.<svg class="choc-icon" viewBox="0 0 36 36" aria-hidden="true"><rect x="6" y="4" width="24" height="28" rx="3" fill="#5c3317" stroke="#141414" stroke-width="2.2"/><rect x="9" y="7" width="8" height="5" rx="1" fill="#7c4724"/><rect x="19" y="7" width="8" height="5" rx="1" fill="#7c4724"/><rect x="9" y="14" width="8" height="5" rx="1" fill="#7c4724"/><rect x="19" y="14" width="8" height="5" rx="1" fill="#7c4724"/><path d="M5 19 L31 16 L31 32 Q31 33 29 33 L7 33 Q5 33 5 32 Z" fill="#2343c4" stroke="#141414" stroke-width="2"/><path d="M5 19 L14 23 L23 18 L31 21" fill="none" stroke="#fffdf7" stroke-width="1.8" stroke-linecap="round"/></svg>
          </h2>
          <p class="about-copy" id="about-copy"></p>
          <div class="skill-chips" id="skill-chips"></div>
        </div>
      </div>
    </section>

    <!-- =================================================================
         08 / STATS
         ================================================================= -->
    <section class="band" style="padding-top: 24px;">
      <div class="wrap stats-grid" id="stats-grid"></div>
    </section>

    <!-- =================================================================
         09 / MARQUEE
         ================================================================= -->
    <div class="marquee-strip" aria-hidden="true">
      <div class="marquee-track" id="marquee-track"></div>
    </div>

    <!-- =================================================================
         10 / WORK: PIXEL DESKTOP
         ================================================================= -->
    <section id="work" class="work-band">
      <div class="wrap">
        <div class="work-head reveal">
          <div>
            <div class="kicker">SELECTED WORK</div>
            <h2 class="sec-h2">
              My desktop. <span class="u-word">Open<svg viewBox="0 0 100 16" preserveAspectRatio="none"><path pathLength="1" d="M2 10 Q50 3 98 11"></path></svg></span> anything.
            </h2>
          </div>
          <p class="work-lead" id="work-lead"></p>
        </div>

        <div class="os-window reveal">
          <div class="os-titlebar">
            <div class="os-dots" aria-hidden="true"><span class="os-dot"></span><span class="os-dot"></span><span class="os-dot"></span></div>
            <span class="os-title-pill" id="os-path">C:\\LUNA\\WORK</span>
            <span class="os-title-pill" id="os-count">9 ITEMS</span>
          </div>
          <div class="os-grid" id="os-grid"></div>
          <div class="os-statusbar">
            <span id="os-status">Ready.</span>
            <span>all systems ready</span>
          </div>
        </div>
      </div>
    </section>

    <!-- =================================================================
         11 / PROCESS
         ================================================================= -->
    <section id="process" class="band">
      <div class="wrap">
        <div class="reveal">
          <div class="kicker">HOW I BUILD</div>
          <h2 class="sec-h2">
            Talk, sketch, build, <span class="u-word">launch.<svg viewBox="0 0 100 16" preserveAspectRatio="none"><path pathLength="1" d="M2 10 Q50 3 98 11"></path></svg></span>
          </h2>
          <p class="about-copy" style="margin-top: 12px;">Small steps, shared often. Then I polish it until it feels good.</p>
        </div>

        <div class="process-wrap" id="process-wrap">
          <svg class="process-arrows" viewBox="0 0 1100 60" preserveAspectRatio="none" aria-hidden="true">
            <path class="proc-arrow-path" style="--d:0s" pathLength="1" d="M180 42 Q265 4 345 40 M335 32 L347 41 L333 45"></path>
            <path class="proc-arrow-path" style="--d:0.25s" pathLength="1" d="M460 42 Q550 4 630 40 M620 32 L632 41 L618 45"></path>
            <path class="proc-arrow-path" style="--d:0.5s" pathLength="1" d="M750 42 Q835 4 915 40 M905 32 L917 41 L903 45"></path>
          </svg>
          <div class="process-grid">
            <article class="proc-card reveal" style="--rot:-2deg">
              <div class="proc-tape"></div>
              <span class="proc-step">STEP 01</span>
              <svg width="38" height="32" viewBox="0 0 38 32" fill="none" stroke="#2343c4" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 6h28v16H14l-7 6v-6H5z"></path></svg>
              <h3 class="proc-title">Understand</h3>
              <p class="proc-line">We start by talking about your goals, what you need, and the problems worth solving.</p>
            </article>
            <article class="proc-card reveal" style="--rot:1.5deg">
              <div class="proc-tape"></div>
              <span class="proc-step">STEP 02</span>
              <svg width="38" height="32" viewBox="0 0 38 32" fill="none" stroke="#2343c4" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 25l4-10L24 2l6 6L17 21zM20 6l6 6"></path></svg>
              <h3 class="proc-title">Analyze</h3>
              <p class="proc-line">I dig into the details, connect the dots, and turn your ideas into a clear direction.</p>
            </article>
            <article class="proc-card reveal" style="--rot:-1deg">
              <div class="proc-tape"></div>
              <span class="proc-step">STEP 03</span>
              <svg width="38" height="32" viewBox="0 0 38 32" fill="none" stroke="#2343c4" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="4" width="26" height="18" rx="2"></rect><path d="M2 26h34M15 11l-3 2 3 2M23 11l3 2-3 2"></path></svg>
              <h3 class="proc-title">Design &amp; Build</h3>
              <p class="proc-line">I bring ideas to life through thoughtful designs and digital experiences that work.</p>
            </article>
            <article class="proc-card reveal" style="--rot:2deg">
              <div class="proc-tape"></div>
              <span class="proc-step">STEP 04</span>
              <svg width="38" height="32" viewBox="0 0 38 32" fill="none" stroke="#2343c4" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 4c6 4 8 11 6 18l-6 4-6-4c-2-7 0-14 6-18z"></path><circle cx="19" cy="13" r="2.2"></circle></svg>
              <h3 class="proc-title">Launch &amp; Refine</h3>
              <p class="proc-line">We bring it to life, see how it works, and keep improving until it feels just right.</p>
              <button type="button" class="hidden-coin-btn" id="process-coin-btn" aria-label="Collect hidden coin on Launch card" style="position:absolute; right:12px; bottom:10px;"></button>
            </article>
          </div>
        </div>
      </div>
    </section>

    <!-- =================================================================
         12 / TOOLS INVENTORY
         ================================================================= -->
    <section id="tools" class="band" style="padding-top: 24px;">
      <div class="wrap reveal">
        <div class="kicker">TOOLS</div>
        <h2 class="sec-h2">
          What&#39;s in my <span class="u-word">inventory.<svg viewBox="0 0 100 16" preserveAspectRatio="none"><path pathLength="1" d="M2 10 Q50 3 98 11"></path></svg></span>
        </h2>
        <div class="inv-row" id="inv-row"></div>
      </div>
    </section>

    <!-- =================================================================
         12b / JOURNEY TIMELINE (EDUCATION & EXPERIENCE)
         ================================================================= -->
    <section id="journey" class="band" style="padding-top: 24px;">
      <div class="wrap">
        <div class="reveal">
          <div class="kicker" id="journey-kicker">JOURNEY</div>
          <h2 class="sec-h2" id="journey-heading">
            Education &amp; <span class="u-word">experience<svg viewBox="0 0 100 16" preserveAspectRatio="none"><path pathLength="1" d="M2 10 Q50 3 98 11"></path></svg></span> path.
          </h2>
        </div>

        <div class="journey-track" id="journey-track">
          <article class="journey-item is-left reveal">
            <span class="journey-node" aria-hidden="true"></span>
            <div class="pxbox journey-card">
              <div class="journey-top">
                <span class="journey-badge">EDUCATION</span>
                <span class="journey-year">2024 – Present</span>
              </div>
              <h3 class="journey-title">Universitas Pembangunan Nasional &ldquo;Veteran&rdquo; Yogyakarta</h3>
              <p class="journey-role">Undergraduate Student in Information Systems</p>
            </div>
          </article>

          <article class="journey-item is-right reveal">
            <span class="journey-node" aria-hidden="true"></span>
            <div class="pxbox journey-card">
              <div class="journey-top">
                <span class="journey-badge">ORGANIZATION</span>
                <span class="journey-year">2025</span>
              </div>
              <h3 class="journey-title">BEM KM Universitas Pembangunan Nasional &ldquo;Veteran&rdquo; Yogyakarta</h3>
              <p class="journey-role">Staff, Ministry of External Affairs</p>
            </div>
          </article>

          <article class="journey-item is-left reveal">
            <span class="journey-node" aria-hidden="true"></span>
            <div class="pxbox journey-card">
              <div class="journey-top">
                <span class="journey-badge">LEADERSHIP</span>
                <span class="journey-year">2026</span>
              </div>
              <h3 class="journey-title">HIMASISFO 8th Anniversary</h3>
              <p class="journey-role">Sponsorship Coordinator</p>
            </div>
          </article>

          <article class="journey-item is-right reveal">
            <span class="journey-node" aria-hidden="true"></span>
            <div class="pxbox journey-card">
              <div class="journey-top">
                <span class="journey-badge">COMPETITION</span>
                <span class="journey-year">2026</span>
              </div>
              <h3 class="journey-title">Veternity Beraksi Business Plan</h3>
              <p class="journey-role">Finalist &mdash; &ldquo;Sibiko&rdquo;</p>
              <p class="journey-desc">Co-developed an AI-based two-way sign language interpreter business plan, financial projections, and Figma prototype.</p>
            </div>
          </article>
        </div>
      </div>
    </section>

    <!-- =================================================================
         13 / CONTACT & FOOTER
         ================================================================= -->
    <section id="contact" class="contact-sec">
      <div class="wrap contact-grid">
        <div class="doodle-card reveal" id="doodle-card">
          <div class="doodle-note tl">the paw is<br>non-negotiable</div>
          <div class="doodle-note tr">coffee no. 3<br>(click it)</div>
          <svg class="doodle-svg" id="about-doodle" viewBox="0 0 600 440" role="img" aria-label="Blue pencil sketchbook drawing of a laptop with a paw sticker, a steaming coffee mug, and a potted plant">
            <defs>
              <filter id="pencil">
                <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" result="pnoise"></feTurbulence>
                <feDisplacementMap in="SourceGraphic" in2="pnoise" scale="2"></feDisplacementMap>
              </filter>
            </defs>
            <g filter="url(#pencil)">
              <!-- Desk line -->
              <path class="pencil-line" pathLength="1" d="M36 370 L564 370"></path>
              <!-- Laptop base & lid -->
              <path class="pencil-line" pathLength="1" d="M88 370 L282 370 L294 352 L76 352 Z"></path>
              <path class="pencil-line" pathLength="1" d="M108 352 L72 208 L228 194 L264 352"></path>
              <!-- Laptop light diagonal hatching (fades in at 98%) -->
              <g class="doodle-fade" stroke="#2343c4" stroke-width="1.6" opacity="0.35">
                <path d="M90 225 L118 205"></path><path d="M96 245 L142 212"></path><path d="M102 265 L164 218"></path>
                <path d="M108 285 L186 226"></path><path d="M114 305 L204 236"></path>
              </g>
              <!-- Paw sticker on laptop -->
              <g class="doodle-fade" fill="#2343c4" transform="translate(152 262) rotate(-10)">
                <ellipse cx="18" cy="24" rx="13" ry="10"></ellipse>
                <circle cx="5" cy="9" r="5"></circle><circle cx="15" cy="4" r="5"></circle><circle cx="26" cy="5" r="5"></circle><circle cx="34" cy="12" r="4.5"></circle>
              </g>
              <!-- Tiny heart doodle above laptop -->
              <path class="pencil-line" pathLength="1" d="M150 154 C144 144 130 148 134 159 C137 166 150 174 150 174 C150 174 163 166 166 159 C170 148 156 144 150 154 Z"></path>
              <!-- Sticky note on desk -->
              <path class="pencil-line" pathLength="1" d="M312 370 L322 330 L372 334 L362 370"></path>
              <!-- Mug + handle + hand coming from right -->
              <path class="pencil-line" pathLength="1" d="M388 228 L478 228 L470 356 Q468 370 433 370 Q398 370 396 356 Z"></path>
              <path class="pencil-line" pathLength="1" d="M476 254 C504 254 504 314 472 314"></path>
              <!-- Hand & three fingers from right -->
              <path class="pencil-line" pathLength="1" d="M566 268 L508 264 Q492 264 492 276 Q492 288 510 288 L566 290"></path>
              <path class="pencil-line" pathLength="1" d="M506 288 Q490 290 490 302 Q490 314 510 314 L566 318"></path>
              <path class="pencil-line" pathLength="1" d="M508 314 Q494 316 496 328 Q498 338 522 338 L566 342"></path>
              <!-- Potted plant with 3 leaves on right -->
              <path class="pencil-line" pathLength="1" d="M510 370 L504 334 L548 334 L542 370 Z"></path>
              <path class="pencil-line" pathLength="1" d="M526 334 C512 310 500 294 516 284 C528 298 526 318 526 334"></path>
              <path class="pencil-line" pathLength="1" d="M526 334 C528 308 538 286 550 288 C554 304 540 322 526 334"></path>
              <!-- Curved arrows from notes -->
              <path class="pencil-line" pathLength="1" d="M84 68 C74 114 94 176 138 238"></path>
              <path class="pencil-line" pathLength="1" d="M516 74 C516 124 490 164 452 206"></path>
            </g>
            <!-- Steam lines -->
            <path class="steam-line" style="animation-delay:0s" d="M412 206 C404 190 422 178 412 162"></path>
            <path class="steam-line" style="animation-delay:0.9s" d="M434 202 C426 186 444 172 434 154"></path>
            <path class="steam-line" style="animation-delay:1.8s" d="M454 206 C446 190 464 178 454 162"></path>
            <!-- Mug handwritten text -->
            <g class="doodle-fade" id="mug-text-group" transform="translate(432 280) rotate(-3)" text-anchor="middle" fill="#2343c4" font-family="Gaegu, Comic Sans MS, cursive" font-weight="700" font-size="18">
              <text y="-18" id="mug-l1">UI / UX</text>
              <text y="2" id="mug-l2">DESIGN</text>
              <text y="22">IS MY</text>
              <text y="42">PASSION</text>
            </g>
          </svg>
          <button type="button" class="mug-hotspot" id="mug-btn" aria-label="Click Luna&#39;s coffee mug"></button>
        </div>

        <div class="reveal contact-content">
          <div class="kicker">CONTACT</div>
          <h2 class="sec-h2">
            Let&#39;s make something people <span class="u-word">want<svg viewBox="0 0 100 16" preserveAspectRatio="none"><path pathLength="1" d="M2 10 Q50 3 98 11"></path></svg></span> to touch.
          </h2>
          <form class="pill contact-form" id="contact-form">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="M20 20l-3.5-3.5"></path></svg>
            <input type="text" id="contact-input" placeholder="say hi to luna…" aria-label="Message for Luna">
            <button type="submit" class="talk-btn">Let&#39;s talk ↗</button>
          </form>
          <div class="contact-links">
            <a href="https://www.linkedin.com/in/serena-luna-halim/" id="contact-li" target="_blank" rel="noopener">linkedin ↗</a>
            <a href="https://instagram.com/serenalunaa_" id="contact-ig" target="_blank" rel="noopener">@serenalunaa_ ↗</a>
            <a href="mailto:serenalunaa8@gmail.com" id="contact-email">email me ↗</a>
          </div>
        </div>
      </div>
    </section>
  </main>

  <footer class="wrap site-footer">
    <span id="footer-copy">© Serena Luna Halim · made with care and too much chocolate</span>
    <span class="footer-coin-wrap">
      <span id="footer-coin-text">you found 0 of 7 coins</span>
      <button type="button" class="hidden-coin-btn" id="footer-coin-btn" aria-label="Collect hidden coin in footer"></button>
    </span>
  </footer>

  <!-- Window container -->
  <div id="win-layer"></div>
`;
