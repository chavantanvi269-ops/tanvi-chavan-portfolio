/* ============================================================
   TANVI CHAVAN — INTERACTIVE PORTFOLIO ENGINE
   Zero external dependencies · Vanilla ES2022
   ============================================================ */

(() => {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /* ---------- Toast Notification ---------- */
  const toastEl = $('#toast');
  let toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2200);
  }

  /* ---------- Theme Toggle (Paper / Archival Ink) ---------- */
  const themeBtn = $('#theme-toggle');
  const themeLabel = $('#theme-label');

  function applyTheme(mode) {
    const isInk = mode === 'ink';
    document.documentElement.setAttribute('data-theme', isInk ? 'ink' : 'paper');
    if (themeLabel) themeLabel.textContent = isInk ? 'Paper' : 'Ink';
    if (themeBtn) themeBtn.setAttribute('aria-pressed', String(isInk));
    try { localStorage.setItem('tc-theme', isInk ? 'ink' : 'paper'); } catch (_) {}
    if (typeof window.__redrawTrafficTheme === 'function') window.__redrawTrafficTheme();
    if (typeof window.__renderFinVerse === 'function') window.__renderFinVerse();
  }

  let initialTheme = 'paper';
  try {
    const saved = localStorage.getItem('tc-theme');
    if (saved === 'ink' || saved === 'paper') initialTheme = saved;
  } catch (_) {}
  applyTheme(initialTheme);

  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const next = document.documentElement.getAttribute('data-theme') === 'ink' ? 'paper' : 'ink';
      applyTheme(next);
      showToast(next === 'ink' ? 'Archival Ink mode' : 'Cotton Paper mode');
    });
  }

  /* ---------- Live Nashik Clock (IST) ---------- */
  const clockEl = $('#nashik-clock');
  function updateClock() {
    if (!clockEl) return;
    try {
      const now = new Date();
      const fmt = new Intl.DateTimeFormat('en-IN', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      }).format(now);
      clockEl.textContent = `Nashik ${fmt} IST`;
    } catch (_) {
      clockEl.textContent = 'Nashik, IN';
    }
  }
  updateClock();
  setInterval(updateClock, 30000);

  /* ---------- Keyboard Shortcuts ---------- */
  document.addEventListener('keydown', (e) => {
    const tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 't' || e.key === 'T') {
      themeBtn && themeBtn.click();
    }
  });

  /* ---------- Mobile Menu Drawer ---------- */
  const menuToggle = $('#menu-toggle');
  const mobileDrawer = $('#mobile-drawer');
  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', () => {
      const open = mobileDrawer.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', String(open));
    });
    $$('.nav-link', mobileDrawer).forEach((link) => {
      link.addEventListener('click', () => {
        mobileDrawer.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ---------- Scroll Progress & Active Nav ---------- */
  const progressBar = $('#progress-rule');
  const navLinks = $$('.masthead-nav .nav-link');
  const sections = navLinks.map((l) => $(l.getAttribute('href'))).filter(Boolean);

  function onScroll() {
    const scrollTop = window.scrollY;
    const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    if (progressBar) {
      progressBar.style.width = `${Math.min(100, (scrollTop / docH) * 100).toFixed(2)}%`;
    }
    let currentId = sections[0] ? sections[0].id : '';
    for (const sec of sections) {
      if (sec.getBoundingClientRect().top <= 160) currentId = sec.id;
    }
    navLinks.forEach((l) => {
      l.classList.toggle('active', l.getAttribute('href') === `#${currentId}`);
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Intersection Observer Reveals ---------- */
  const revealItems = $$('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          io.unobserve(entry.target);
        }
      }
    }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });
    revealItems.forEach((el) => io.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add('visible'));
  }

  /* ---------- Copy to Clipboard Helpers ---------- */
  function copyText(text, label) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text)
        .then(() => showToast(`${label} copied`))
        .catch(() => fallbackCopy(text, label));
    } else {
      fallbackCopy(text, label);
    }
  }

  function fallbackCopy(text, label) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast(`${label} copied`);
    } catch (_) {
      showToast(text);
    }
    document.body.removeChild(ta);
  }

  $$('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', () => {
      copyText(btn.getAttribute('data-copy'), btn.getAttribute('data-copy-label') || 'Copied');
    });
  });

  /* ---------- Career & Academic Ledger ---------- */
  const ledgerRows = $$('.ledger-row');
  ledgerRows.forEach((row) => {
    const trigger = $('.ledger-trigger', row);
    if (!trigger) return;
    trigger.addEventListener('click', () => {
      const willOpen = !row.classList.contains('open');
      row.classList.toggle('open', willOpen);
      trigger.setAttribute('aria-expanded', String(willOpen));
    });
  });

  $$('.filter-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      $$('.filter-tab').forEach((t) => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');
      const filter = tab.getAttribute('data-filter');
      ledgerRows.forEach((row) => {
        const match = filter === 'all' || row.getAttribute('data-kind') === filter;
        row.classList.toggle('hidden', !match);
      });
    });
  });

  /* ---------- Skill Specimen Cabinet ---------- */
  const SKILL_EVIDENCE = {
    'Python': {
      category: 'Core Language & Data',
      context: 'Used across data wrangling, Exploratory Data Analysis, computer vision detection pipelines, and the FinVerse hackathon backend prototype.',
      where: 'Techredy IT Solutions · AI Traffic · FinVerse',
      period: '2025 – Present'
    },
    'Pandas': {
      category: 'Data & Analytics',
      context: 'Applied for cleaning, transforming, and exploring structured and unstructured datasets to surface trends, patterns, and anomalies.',
      where: 'Data Analyst @ Techredy IT Solutions',
      period: 'Nov 2026 – Present'
    },
    'NumPy': {
      category: 'Data & Analytics',
      context: 'Used alongside Pandas for fast numerical array operations during data preprocessing and exploratory analysis.',
      where: 'Data Analyst @ Techredy IT Solutions',
      period: 'Nov 2026 – Present'
    },
    'Matplotlib': {
      category: 'Data Visualization',
      context: 'Used to chart distributions, anomalies, and trend summaries during Exploratory Data Analysis workflows.',
      where: 'Data Analyst @ Techredy IT Solutions',
      period: 'Nov 2026 – Present'
    },
    'Power BI': {
      category: 'Core Technical Skill',
      context: 'Listed core analytics tool for translating cleaned datasets into clear visual reports and executive summaries.',
      where: 'Technical Skills Portfolio',
      period: 'Core Tool'
    },
    'Excel': {
      category: 'Core Technical Skill',
      context: 'Used for quick tabular inspection, structured data cleaning, pivot breakdowns, and spreadsheet analysis.',
      where: 'Technical Skills Portfolio',
      period: 'Core Tool'
    },
    'HTML': {
      category: 'Web & Frontend',
      context: 'Foundation for building semantic, responsive web interfaces across frontend and fullstack applications.',
      where: 'Fullstack Developer @ Innovation Hub',
      period: 'Jan 2024 – Feb 2024'
    },
    'CSS': {
      category: 'Web & Frontend',
      context: 'Used to craft clean, responsive layouts and styled UI components adapted across desktop and mobile viewports.',
      where: 'Fullstack Developer @ Innovation Hub',
      period: 'Jan 2024 – Feb 2024'
    },
    'JavaScript': {
      category: 'Web & Frontend',
      context: 'Used for interactive UI behavior, client-side state updates, and connecting responsive frontends to backend services.',
      where: 'Fullstack Developer @ Innovation Hub',
      period: 'Jan 2024 – Feb 2024'
    },
    'React.js': {
      category: 'Web & Frontend',
      context: 'Applied for designing and implementing modular, responsive user interfaces during fullstack internship work.',
      where: 'Fullstack Developer @ Innovation Hub',
      period: 'Jan 2024 – Feb 2024'
    },
    'PHP': {
      category: 'Core Technical Skill',
      context: 'Core server-side scripting skill supporting fullstack web development and backend form/data handling.',
      where: 'Technical Skills Portfolio',
      period: 'Core Tool'
    },
    'Git & GitHub': {
      category: 'Version Control',
      context: 'Used for version control, collaboration, and publishing projects publicly on github.com/chavantanvi269-ops.',
      where: 'All Engineering & Data Work',
      period: 'Ongoing'
    },
    'OpenCV': {
      category: 'Computer Vision',
      context: 'Handles live camera frame ingestion, preprocessing, and bounding-box visualization for four-way traffic monitoring.',
      where: 'AI-based Traffic Management',
      period: 'Mar 2025'
    },
    'YOLOv8 / v3': {
      category: 'Deep Learning Vision',
      context: 'Real-time vehicle detection, classification, and counting powering density calculations across four intersection directions.',
      where: 'AI-based Traffic Management',
      period: 'Mar 2025'
    },
    'SORT Tracking': {
      category: 'Object Tracking',
      context: 'Tracks vehicles consistently across frames to avoid double-counting when estimating directional lane density.',
      where: 'AI-based Traffic Management',
      period: 'Mar 2025'
    },
    'Flask': {
      category: 'Python Web Backend',
      context: 'Serves the lightweight backend coordinating computer vision detections with dynamic signal timing logic.',
      where: 'AI-based Traffic Management',
      period: 'Mar 2025'
    },
    'ESP32 / Arduino': {
      category: 'Hardware Actuation',
      context: 'Bridges software traffic density decisions directly to physical LED signal controllers to adjust phases dynamically.',
      where: 'AI-based Traffic Management',
      period: 'Mar 2025'
    },
    'Figma': {
      category: 'UI / UX Prototyping',
      context: 'Used during the 36-hour SVERI national hackathon to rapidly design FinVerse’s gamified financial literacy screens and flows.',
      where: 'FinVerse (Top 5 / 40 Teams)',
      period: 'Sept 2026'
    }
  };

  const folioCat = $('#folio-cat');
  const folioName = $('#folio-name');
  const folioContext = $('#folio-context');
  const folioWhere = $('#folio-where');
  const folioPeriod = $('#folio-period');

  $$('.skill-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      const name = chip.getAttribute('data-skill');
      const info = SKILL_EVIDENCE[name];
      if (!info) return;
      $$('.skill-chip').forEach((c) => {
        c.classList.remove('selected');
        c.setAttribute('aria-pressed', 'false');
      });
      chip.classList.add('selected');
      chip.setAttribute('aria-pressed', 'true');
      if (folioCat) folioCat.textContent = info.category;
      if (folioName) folioName.textContent = name;
      if (folioContext) folioContext.textContent = info.context;
      if (folioWhere) folioWhere.textContent = info.where;
      if (folioPeriod) folioPeriod.textContent = info.period;
    });
  });

  /* ---------- Contact Inquiry Composer (mailto:) ---------- */
  const inquiryForm = $('#inquiry-form');
  if (inquiryForm) {
    inquiryForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = $('#inq-name').value.trim();
      const email = $('#inq-email').value.trim();
      const message = $('#inq-message').value.trim();
      if (!name || !email || !message) {
        showToast('Please fill all fields');
        return;
      }
      const subject = encodeURIComponent(`Portfolio Inquiry from ${name}`);
      const body = encodeURIComponent(`Hi Tanvi,\n\n${message}\n\nBest,\n${name}\n${email}`);
      window.location.href = `mailto:chavantanvi269@gmail.com?subject=${subject}&body=${body}`;
      showToast('Opening email draft...');
      inquiryForm.reset();
    });
  }

  /* ============================================================
     SPECIMEN 01: AI-BASED 4-WAY TRAFFIC SIGNAL SIMULATOR
     ============================================================ */
  const canvas = $('#traffic-canvas');
  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext('2d');
    const modeAiBtn = $('#mode-ai');
    const modeFixedBtn = $('#mode-fixed');
    const rushBtn = $('#rush-btn');
    const pauseBtn = $('#pause-btn');

    const roVehicles = $('#ro-vehicles');
    const roPhase = $('#ro-phase');
    const roQueue = $('#ro-queue');
    const roWait = $('#ro-wait');

    let mode = 'ai'; // 'ai' | 'fixed'
    let paused = false;
    let axis = 'NS'; // 'NS' | 'EW'
    let phaseState = 'green'; // 'green' | 'amber'
    let phaseTimer = 0;
    let spawnTimer = 0;
    let idCounter = 1;
    let vehicles = [];
    let completedWaits = [];
    let w = 480;
    let h = 360;

    function getPalette() {
      const s = getComputedStyle(document.documentElement);
      return {
        bg: s.getPropertyValue('--bg-plate').trim() || '#FAF7F0',
        road: s.getPropertyValue('--bg-road').trim() || '#DFD8CA',
        mark: s.getPropertyValue('--bg-road-mark').trim() || 'rgba(22,20,18,0.28)',
        ink: s.getPropertyValue('--ink').trim() || '#161412',
        muted: s.getPropertyValue('--ink-muted').trim() || '#6E665B',
        accent: s.getPropertyValue('--accent').trim() || '#C84B31',
        forest: s.getPropertyValue('--forest').trim() || '#2D4F43',
        amber: s.getPropertyValue('--amber').trim() || '#B8791E',
        green: s.getPropertyValue('--signal-green').trim() || '#2B6E52',
        red: s.getPropertyValue('--signal-red').trim() || '#C84B31'
      };
    }

    function resizeCanvas() {
      const rect = canvas.parentElement.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.max(260, Math.round(rect.width));
      h = Math.max(200, Math.round(rect.height));
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function laneMetrics() {
      const cx = w / 2;
      const cy = h / 2;
      const roadW = Math.min(w, h) * 0.28;
      const half = roadW / 2;
      return { cx, cy, roadW, half, laneOffset: half * 0.48 };
    }

    function spawnVehicle(forcedDir) {
      if (vehicles.length >= 28) return;
      const dirs = ['N', 'S', 'E', 'W'];
      const dir = forcedDir || dirs[Math.floor(Math.random() * dirs.length)];
      const kindRoll = Math.random();
      const kind = kindRoll > 0.84 ? 'BUS' : (kindRoll < 0.22 ? 'BIKE' : 'CAR');
      const len = kind === 'BUS' ? 30 : (kind === 'BIKE' ? 14 : 21);
      const wid = kind === 'BUS' ? 14 : (kind === 'BIKE' ? 8 : 11);
      const conf = (0.86 + Math.random() * 0.12).toFixed(2);
      const m = laneMetrics();

      let x = 0, y = 0, vx = 0, vy = 0;
      const speed = kind === 'BUS' ? 42 : (kind === 'BIKE' ? 62 : 52);

      if (dir === 'E') { x = -len - 6; y = m.cy + m.laneOffset; vx = 1; vy = 0; }
      if (dir === 'W') { x = w + len + 6; y = m.cy - m.laneOffset; vx = -1; vy = 0; }
      if (dir === 'S') { x = m.cx - m.laneOffset; y = -len - 6; vx = 0; vy = 1; }
      if (dir === 'N') { x = m.cx + m.laneOffset; y = h + len + 6; vx = 0; vy = -1; }

      // Avoid immediate spawn overlap
      const blocked = vehicles.some((v) => v.dir === dir && Math.hypot(v.x - x, v.y - y) < len + 18);
      if (blocked) return;

      vehicles.push({
        id: idCounter++,
        dir, kind, len, wid, conf, speed,
        x, y, vx, vy,
        waitTime: 0,
        stopped: false
      });
    }

    function seedInitial() {
      vehicles = [];
      completedWaits = [];
      ['N', 'S', 'E', 'W', 'E', 'W'].forEach((d) => spawnVehicle(d));
    }

    function countQueued() {
      const m = laneMetrics();
      let ns = 0, ew = 0;
      for (const v of vehicles) {
        if (v.dir === 'E' && v.x < m.cx - m.half + 2) ew++;
        if (v.dir === 'W' && v.x > m.cx + m.half - 2) ew++;
        if (v.dir === 'S' && v.y < m.cy - m.half + 2) ns++;
        if (v.dir === 'N' && v.y > m.cy + m.half - 2) ns++;
      }
      return { ns, ew };
    }

    function stepSim(dt) {
      const m = laneMetrics();
      phaseTimer += dt;
      spawnTimer += dt;

      if (spawnTimer > 0.72) {
        spawnTimer = 0;
        spawnVehicle();
      }

      const q = countQueued();

      if (phaseState === 'green') {
        if (mode === 'fixed') {
          if (phaseTimer >= 6.0) {
            phaseState = 'amber';
            phaseTimer = 0;
          }
        } else {
          // AI Adaptive: switch immediately if current axis is nearly empty and opposing has demand, or after balanced cap
          const currQ = axis === 'NS' ? q.ns : q.ew;
          const oppQ = axis === 'NS' ? q.ew : q.ns;
          const minGreen = 2.1;
          const maxGreen = 6.5;
          if ((phaseTimer >= minGreen && oppQ >= currQ + 2) ||
              (phaseTimer >= minGreen && currQ === 0 && oppQ > 0) ||
              (phaseTimer >= maxGreen && oppQ > 0)) {
            phaseState = 'amber';
            phaseTimer = 0;
          }
        }
      } else {
        if (phaseTimer >= 1.15) {
          axis = axis === 'NS' ? 'EW' : 'NS';
          phaseState = 'green';
          phaseTimer = 0;
        }
      }

      const stopPad = m.half + 10;

      for (const v of vehicles) {
        const isNS = v.dir === 'N' || v.dir === 'S';
        const myGreen = phaseState === 'green' && ((isNS && axis === 'NS') || (!isNS && axis === 'EW'));
        let mustStop = false;

        // Check stop line (only if approaching intersection)
        if (!myGreen) {
          if (v.dir === 'E' && v.x + v.len / 2 <= m.cx - m.half && v.x + v.len / 2 >= m.cx - stopPad - 10) mustStop = true;
          if (v.dir === 'W' && v.x - v.len / 2 >= m.cx + m.half && v.x - v.len / 2 <= m.cx + stopPad + 10) mustStop = true;
          if (v.dir === 'S' && v.y + v.len / 2 <= m.cy - m.half && v.y + v.len / 2 >= m.cy - stopPad - 10) mustStop = true;
          if (v.dir === 'N' && v.y - v.len / 2 >= m.cy + m.half && v.y - v.len / 2 <= m.cy + stopPad + 10) mustStop = true;
        }

        // Check lead vehicle spacing
        if (!mustStop) {
          for (const other of vehicles) {
            if (other.id === v.id || other.dir !== v.dir) continue;
            const gap = (v.dir === 'E' ? other.x - v.x :
                         v.dir === 'W' ? v.x - other.x :
                         v.dir === 'S' ? other.y - v.y :
                         v.y - other.y);
            if (gap > 0 && gap < (v.len + other.len) / 2 + 12) {
              mustStop = true;
              break;
            }
          }
        }

        v.stopped = mustStop;
        if (mustStop) {
          v.waitTime += dt;
        } else {
          v.x += v.vx * v.speed * dt;
          v.y += v.vy * v.speed * dt;
        }
      }

      // Remove exited vehicles and record waits
      const alive = [];
      for (const v of vehicles) {
        if (v.x < -70 || v.x > w + 70 || v.y < -70 || v.y > h + 70) {
          completedWaits.push(v.waitTime);
          if (completedWaits.length > 18) completedWaits.shift();
        } else {
          alive.push(v);
        }
      }
      vehicles = alive;

      // Update readouts
      if (roVehicles) roVehicles.textContent = String(vehicles.length);
      if (roPhase) {
        roPhase.textContent = `${axis} ${phaseState.toUpperCase()}`;
        roPhase.style.color = phaseState === 'green' ? 'var(--signal-green)' : 'var(--amber)';
      }
      if (roQueue) roQueue.textContent = `NS:${q.ns} · EW:${q.ew}`;
      if (roWait) {
        const avg = completedWaits.length
          ? completedWaits.reduce((a, b) => a + b, 0) / completedWaits.length
          : (vehicles.reduce((a, v) => a + v.waitTime, 0) / Math.max(1, vehicles.length));
        roWait.textContent = `${avg.toFixed(1)}s`;
      }
    }

    function drawSim() {
      const p = getPalette();
      const m = laneMetrics();

      // Background
      ctx.fillStyle = p.bg;
      ctx.fillRect(0, 0, w, h);

      // Architectural corner blocks hatching feel
      ctx.strokeStyle = p.mark;
      ctx.lineWidth = 0.7;
      ctx.strokeRect(0.5, 0.5, w - 1, h - 1);

      // Roads
      ctx.fillStyle = p.road;
      ctx.fillRect(m.cx - m.half, 0, m.roadW, h);
      ctx.fillRect(0, m.cy - m.half, w, m.roadW);

      // Road outer rules
      ctx.strokeStyle = p.mark;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(m.cx - m.half, 0); ctx.lineTo(m.cx - m.half, m.cy - m.half);
      ctx.moveTo(m.cx + m.half, 0); ctx.lineTo(m.cx + m.half, m.cy - m.half);
      ctx.moveTo(m.cx - m.half, m.cy + m.half); ctx.lineTo(m.cx - m.half, h);
      ctx.moveTo(m.cx + m.half, m.cy + m.half); ctx.lineTo(m.cx + m.half, h);
      ctx.moveTo(0, m.cy - m.half); ctx.lineTo(m.cx - m.half, m.cy - m.half);
      ctx.moveTo(m.cx + m.half, m.cy - m.half); ctx.lineTo(w, m.cy - m.half);
      ctx.moveTo(0, m.cy + m.half); ctx.lineTo(m.cx - m.half, m.cy + m.half);
      ctx.moveTo(m.cx + m.half, m.cy + m.half); ctx.lineTo(w, m.cy + m.half);
      ctx.stroke();

      // Center dashed lane dividers
      ctx.setLineDash([7, 7]);
      ctx.beginPath();
      ctx.moveTo(m.cx, 0); ctx.lineTo(m.cx, m.cy - m.half);
      ctx.moveTo(m.cx, m.cy + m.half); ctx.lineTo(m.cx, h);
      ctx.moveTo(0, m.cy); ctx.lineTo(m.cx - m.half, m.cy);
      ctx.moveTo(m.cx + m.half, m.cy); ctx.lineTo(w, m.cy);
      ctx.stroke();
      ctx.setLineDash([]);

      // Detection ROI crosshair frame inside intersection
      ctx.strokeStyle = mode === 'ai' ? p.forest : p.muted;
      ctx.globalAlpha = 0.35;
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 4]);
      ctx.strokeRect(m.cx - m.half - 6, m.cy - m.half - 6, m.roadW + 12, m.roadW + 12);
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;

      // Traffic signal indicator beacons (4 corners)
      const nsColor = axis === 'NS' ? (phaseState === 'green' ? p.green : p.amber) : p.red;
      const ewColor = axis === 'EW' ? (phaseState === 'green' ? p.green : p.amber) : p.red;
      const beacons = [
        { x: m.cx - m.half - 11, y: m.cy - m.half - 11, c: nsColor, lbl: 'S' },
        { x: m.cx + m.half + 11, y: m.cy + m.half + 11, c: nsColor, lbl: 'N' },
        { x: m.cx - m.half - 11, y: m.cy + m.half + 11, c: ewColor, lbl: 'E' },
        { x: m.cx + m.half + 11, y: m.cy - m.half - 11, c: ewColor, lbl: 'W' }
      ];
      for (const b of beacons) {
        ctx.fillStyle = b.c;
        ctx.beginPath();
        ctx.arc(b.x, b.y, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = p.bg;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      // Draw vehicles + YOLO corner detection boxes
      for (const v of vehicles) {
        const horiz = v.dir === 'E' || v.dir === 'W';
        const rw = horiz ? v.len : v.wid;
        const rh = horiz ? v.wid : v.len;
        const left = v.x - rw / 2;
        const top = v.y - rh / 2;

        ctx.fillStyle = v.kind === 'BUS' ? p.accent : (v.kind === 'BIKE' ? p.amber : p.ink);
        ctx.fillRect(left, top, rw, rh);

        // Windshield accent stripe
        ctx.fillStyle = p.bg;
        ctx.globalAlpha = 0.55;
        if (v.dir === 'E') ctx.fillRect(left + rw - 5, top + 2, 3, rh - 4);
        if (v.dir === 'W') ctx.fillRect(left + 2, top + 2, 3, rh - 4);
        if (v.dir === 'S') ctx.fillRect(left + 2, top + rh - 5, rw - 4, 3);
        if (v.dir === 'N') ctx.fillRect(left + 2, top + 2, rw - 4, 3);
        ctx.globalAlpha = 1;

        // YOLO detection brackets (shown cleanly in AI mode)
        if (mode === 'ai') {
          const pad = 3;
          const bx = left - pad;
          const by = top - pad;
          const bw = rw + pad * 2;
          const bh = rh + pad * 2;
          const c = 4;
          ctx.strokeStyle = v.stopped ? p.accent : p.forest;
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(bx, by + c); ctx.lineTo(bx, by); ctx.lineTo(bx + c, by);
          ctx.moveTo(bx + bw - c, by); ctx.lineTo(bx + bw, by); ctx.lineTo(bx + bw, by + c);
          ctx.moveTo(bx, by + bh - c); ctx.lineTo(bx, by + bh); ctx.lineTo(bx + c, by + bh);
          ctx.moveTo(bx + bw - c, by + bh); ctx.lineTo(bx + bw, by + bh); ctx.lineTo(bx + bw, by + bh - c);
          ctx.stroke();
        }
      }

      // Direction & camera feed annotations
      ctx.fillStyle = p.muted;
      ctx.font = '10px ui-monospace, Menlo, monospace';
      ctx.textAlign = 'left';
      ctx.fillText(mode === 'ai' ? 'CAM-04 // YOLOv8 + SORT ACTIVE' : 'CAM-04 // FIXED TIMER 6.0s', 12, 18);
      ctx.textAlign = 'right';
      ctx.fillText('ESP32 LINK: OK', w - 12, 18);

      // Axis labels inside corners
      const q = countQueued();
      ctx.textAlign = 'left';
      ctx.fillStyle = p.ink;
      ctx.fillText(`N/S Q:${q.ns}`, 12, h - 12);
      ctx.textAlign = 'right';
      ctx.fillText(`E/W Q:${q.ew}`, w - 12, h - 12);
    }

    let lastTs = performance.now();
    function loop(ts) {
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      if (!paused) stepSim(dt);
      drawSim();
      requestAnimationFrame(loop);
    }

    if (modeAiBtn && modeFixedBtn) {
      modeAiBtn.addEventListener('click', () => {
        mode = 'ai';
        modeAiBtn.classList.add('active');
        modeFixedBtn.classList.remove('active');
        showToast('AI Adaptive YOLO mode');
      });
      modeFixedBtn.addEventListener('click', () => {
        mode = 'fixed';
        modeFixedBtn.classList.add('active');
        modeAiBtn.classList.remove('active');
        showToast('Fixed 6s timer mode');
      });
    }

    if (rushBtn) {
      rushBtn.addEventListener('click', () => {
        for (let i = 0; i < 4; i++) {
          setTimeout(() => spawnVehicle('E'), i * 160);
        }
        showToast('Eastbound rush hour injected');
      });
    }

    if (pauseBtn) {
      pauseBtn.addEventListener('click', () => {
        paused = !paused;
        pauseBtn.textContent = paused ? 'Resume' : 'Pause';
      });
    }

    window.__redrawTrafficTheme = drawSim;
    window.addEventListener('resize', () => {
      resizeCanvas();
      drawSim();
    });

    resizeCanvas();
    seedInitial();
    requestAnimationFrame(loop);
  }

  /* ============================================================
     SPECIMEN 02: FINVERSE FINANCIAL LITERACY SIMULATOR
     ============================================================ */
  const finSvg = $('#fin-chart-svg');
  if (finSvg) {
    const sEss = $('#sl-essentials');
    const sSav = $('#sl-savings');
    const sInv = $('#sl-investing');
    const vEss = $('#val-essentials');
    const vSav = $('#val-savings');
    const vInv = $('#val-investing');
    const finNet = $('#fin-net');
    const finBuf = $('#fin-buf');
    const finScore = $('#fin-score');
    const finGrowth = $('#fin-growth');
    const finCoach = $('#fin-coach-text');

    let scenario = 'stipend'; // 'stipend' | 'shock' | 'dip'
    const income = 15000;

    function rebalance(changed) {
      let e = Number(sEss.value);
      let s = Number(sSav.value);
      let inv = Number(sInv.value);

      if (changed === 'e') {
        const rem = 100 - e;
        const oldSum = s + inv;
        s = oldSum > 0 ? Math.round((s / oldSum) * rem) : Math.round(rem / 2);
        inv = rem - s;
      } else if (changed === 's') {
        const maxS = 100 - e;
        if (s > maxS) s = maxS;
        inv = 100 - e - s;
      } else if (changed === 'i') {
        const maxI = 100 - e;
        if (inv > maxI) inv = maxI;
        s = 100 - e - inv;
      }

      sEss.value = e;
      sSav.value = s;
      sInv.value = inv;
      vEss.textContent = `${e}%`;
      vSav.textContent = `${s}%`;
      vInv.textContent = `${inv}%`;
      renderFinVerse();
    }

    function simulate() {
      const savRate = Number(sSav.value) / 100;
      const invRate = Number(sInv.value) / 100;
      let cash = 0;
      let port = 0;
      let debt = 0;
      const points = [{ m: 0, net: 0, cash: 0 }];
      let eventMonth = null;
      let eventLabel = '';

      for (let m = 1; m <= 12; m++) {
        cash += income * savRate;
        cash *= 1.003; // modest savings yield ~3.6% annual
        port += income * invRate;

        let monthlyRet = 0.011; // ~13% annual illustrative growth
        if (scenario === 'dip') {
          if (m === 6) {
            monthlyRet = -0.14;
            eventMonth = 6;
            eventLabel = 'M6: -14% Dip';
          } else if (m >= 7 && m <= 9) {
            monthlyRet = 0.042;
          }
        }
        port *= (1 + monthlyRet);

        if (scenario === 'shock' && m === 4) {
          eventMonth = 4;
          eventLabel = 'M4: ₹6.5k Shock';
          if (cash >= 6500) {
            cash -= 6500;
          } else {
            const shortfall = 6500 - cash;
            cash = 0;
            debt += shortfall;
          }
        }

        debt *= 1.018;
        const net = Math.round(cash + port - debt);
        points.push({ m, net, cash: Math.round(cash) });
      }

      const finalNet = points[12].net;
      const finalCash = points[12].cash;
      const contributed = 12 * income * (savRate + invRate);
      const gainPct = contributed > 0 ? Math.round(((finalNet - contributed) / contributed) * 100) : 0;

      // Literacy Score (0–100) rewarding healthy buffer + balanced investing
      const essVal = Number(sEss.value);
      const savVal = Number(sSav.value);
      const invVal = Number(sInv.value);
      let score = 50;
      if (essVal <= 60) score += 12;
      if (essVal <= 50) score += 6;
      if (savVal >= 15 && savVal <= 35) score += 16;
      else if (savVal >= 10) score += 8;
      if (invVal >= 15 && invVal <= 40) score += 16;
      else if (invVal >= 8) score += 7;
      if (debt > 0) score -= 18;
      score = Math.max(24, Math.min(98, Math.round(score)));

      let coach = '';
      if (debt > 0) {
        coach = `Month 4’s ₹6,500 shock drained your buffer and pushed ₹${Math.round(debt).toLocaleString('en-IN')} into debt. Try raising Savings above 20%.`;
      } else if (scenario === 'shock') {
        coach = `Your emergency buffer absorbed Month 4’s ₹6,500 repair shock with zero debt — keeping your investing plan uninterrupted.`;
      } else if (scenario === 'dip' && invVal >= 20) {
        coach = `You rode out Month 6’s market dip without panic-selling — systematic investing recovered strong by Month 12.`;
      } else if (savVal < 12) {
        coach = `Growth looks lively, but your emergency cushion is thin. Balanced budgets typically keep 15–25% liquid.`;
      } else if (invVal < 10) {
        coach = `Very safe buffer, but inflation slowly erodes idle cash. Shifting a slice into Investing unlocks compounding.`;
      } else {
        coach = `Balanced 50/30/20-inspired split: steady liquidity protects shocks while monthly investing compounds your net worth.`;
      }

      return { points, finalNet, finalCash, gainPct, score, coach, eventMonth, eventLabel };
    }

    function renderFinVerse() {
      const data = simulate();
      const s = getComputedStyle(document.documentElement);
      const cForest = s.getPropertyValue('--forest').trim() || '#2D4F43';
      const cAmber = s.getPropertyValue('--amber').trim() || '#B8791E';
      const cAccent = s.getPropertyValue('--accent').trim() || '#C84B31';
      const cRule = s.getPropertyValue('--rule').trim() || 'rgba(22,20,18,0.16)';
      const cMuted = s.getPropertyValue('--ink-muted').trim() || '#6E665B';

      const W = 480;
      const H = 190;
      const padL = 46;
      const padR = 16;
      const padT = 22;
      const padB = 26;
      const pw = W - padL - padR;
      const ph = H - padT - padB;

      const vals = data.points.map((p) => p.net);
      const minV = Math.min(0, ...vals);
      const maxV = Math.max(25000, ...vals) * 1.12;
      const range = Math.max(1, maxV - minV);

      const xPos = (m) => padL + (m / 12) * pw;
      const yPos = (v) => padT + ph - ((v - minV) / range) * ph;

      const netPath = data.points.map((p, i) => `${i === 0 ? 'M' : 'L'}${xPos(p.m).toFixed(1)},${yPos(p.net).toFixed(1)}`).join(' ');
      const cashPath = data.points.map((p, i) => `${i === 0 ? 'M' : 'L'}${xPos(p.m).toFixed(1)},${yPos(p.cash).toFixed(1)}`).join(' ');
      const areaPath = `${netPath} L${xPos(12).toFixed(1)},${yPos(0).toFixed(1)} L${xPos(0).toFixed(1)},${yPos(0).toFixed(1)} Z`;

      let gridSvg = '';
      for (let i = 0; i <= 3; i++) {
        const gv = minV + (range * i) / 3;
        const gy = yPos(gv).toFixed(1);
        const label = gv >= 1000 || gv <= -1000 ? `₹${Math.round(gv / 1000)}k` : `₹0`;
        gridSvg += `<line x1="${padL}" y1="${gy}" x2="${W - padR}" y2="${gy}" stroke="${cRule}" stroke-dasharray="3,4" />`;
        gridSvg += `<text x="${padL - 8}" y="${Number(gy) + 3.5}" text-anchor="end" fill="${cMuted}" font-size="9.5" font-family="ui-monospace, Menlo, monospace">${label}</text>`;
      }

      let xLabels = '';
      [0, 3, 6, 9, 12].forEach((m) => {
        xLabels += `<text x="${xPos(m).toFixed(1)}" y="${H - 8}" text-anchor="middle" fill="${cMuted}" font-size="9.5" font-family="ui-monospace, Menlo, monospace">M${m}</text>`;
      });

      let eventPin = '';
      if (data.eventMonth !== null) {
        const ep = data.points[data.eventMonth];
        const ex = xPos(ep.m).toFixed(1);
        const ey = yPos(ep.net).toFixed(1);
        eventPin = `
          <line x1="${ex}" y1="${padT}" x2="${ex}" y2="${padT + ph}" stroke="${cAccent}" stroke-dasharray="2,3" opacity="0.7" />
          <circle cx="${ex}" cy="${ey}" r="4.5" fill="${cAccent}" />
          <text x="${Math.min(W - 60, Math.max(padL + 42, Number(ex)))}" y="${padT - 6}" text-anchor="middle" fill="${cAccent}" font-size="9.5" font-family="ui-monospace, Menlo, monospace">${data.eventLabel}</text>
        `;
      }

      finSvg.innerHTML = `
        ${gridSvg}
        <path d="${areaPath}" fill="${cForest}" opacity="0.14" />
        <path d="${cashPath}" fill="none" stroke="${cAmber}" stroke-width="1.8" stroke-dasharray="4,3" />
        <path d="${netPath}" fill="none" stroke="${cForest}" stroke-width="2.4" stroke-linejoin="round" />
        ${eventPin}
        <circle cx="${xPos(12).toFixed(1)}" cy="${yPos(data.finalNet).toFixed(1)}" r="4" fill="${cForest}" />
        ${xLabels}
      `;

      if (finNet) finNet.textContent = `₹${data.finalNet.toLocaleString('en-IN')}`;
      if (finBuf) finBuf.textContent = `₹${data.finalCash.toLocaleString('en-IN')}`;
      if (finScore) finScore.textContent = `${data.score}/100`;
      if (finGrowth) finGrowth.textContent = `${data.gainPct >= 0 ? '+' : ''}${data.gainPct}%`;
      if (finCoach) finCoach.textContent = data.coach;
    }

    sEss.addEventListener('input', () => rebalance('e'));
    sSav.addEventListener('input', () => rebalance('s'));
    sInv.addEventListener('input', () => rebalance('i'));

    $$('[data-scenario]').forEach((btn) => {
      btn.addEventListener('click', () => {
        $$('[data-scenario]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        scenario = btn.getAttribute('data-scenario');
        renderFinVerse();
      });
    });

    window.__renderFinVerse = renderFinVerse;
    renderFinVerse();
  }
})();
