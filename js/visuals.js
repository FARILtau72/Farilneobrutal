/**
 * Editorial Visual Systems (netra.sh-inspired):
 * - Dot-matrix "F" Hero SVG
 * - Halftone dot backdrop canvas
 * - Community dark tile pixel dither canvas
 * - Subtle hover text-scramble on CTA buttons
 * - Single-open FAQ accordion
 * - naviable.id feature preview tabs
 * - Interactive On-Build prompt card
 */

function initHeroDotMatrix() {
  const svg = document.getElementById('hero-dot-matrix');
  if (!svg) return;

  // 13x13 grid forming a bold geometric "F" monogram
  // 2 = primary ink, 1 = mid transitional dot, 0 = subtle grid dot
  const pattern = [
    [0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,2,2,2,2,2,2,2,2,1,0,0],
    [0,0,2,2,2,2,2,2,2,2,2,0,0],
    [0,0,2,2,1,0,0,0,0,0,0,0,0],
    [0,0,2,2,0,0,0,0,0,0,0,0,0],
    [0,0,2,2,2,2,2,2,1,0,0,0,0],
    [0,0,2,2,2,2,2,2,2,0,0,0,0],
    [0,0,2,2,1,0,0,0,0,0,0,0,0],
    [0,0,2,2,0,0,0,0,0,0,0,0,0],
    [0,0,2,2,0,0,0,0,0,0,1,0,0],
    [0,0,2,2,0,0,0,0,0,1,2,0,0],
    [0,0,2,2,0,0,0,0,0,2,2,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0]
  ];

  const ns = 'http://www.w3.org/2000/svg';
  const cols = 13;
  const rows = 13;
  const gapX = 33;
  const gapY = 33;
  const offsetX = 26;
  const offsetY = 22;

  svg.innerHTML = '';
  const circles = [];

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const val = pattern[r][c];
      const cx = offsetX + c * gapX;
      const cy = offsetY + r * gapY;
      const circle = document.createElementNS(ns, 'circle');
      circle.setAttribute('cx', cx);
      circle.setAttribute('cy', cy);

      if (val === 2) {
        circle.setAttribute('r', '9.5');
        circle.setAttribute('fill', '#0a0a0a');
        circle.setAttribute('data-tone', 'ink');
        circle.setAttribute('data-base-r', '9.5');
      } else if (val === 1) {
        circle.setAttribute('r', '6.5');
        circle.setAttribute('fill', '#d4d4d4');
        circle.setAttribute('data-tone', 'mid');
        circle.setAttribute('data-base-r', '6.5');
      } else {
        circle.setAttribute('r', '3.5');
        circle.setAttribute('fill', '#e5e5e5');
        circle.setAttribute('data-tone', 'soft');
        circle.setAttribute('data-base-r', '3.5');
      }

      svg.appendChild(circle);
      circles.push({ el: circle, cx, cy, val });
    }
  }

  // Subtle hover proximity scaling (respects reduced motion)
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion) return;

  svg.addEventListener('pointermove', (e) => {
    const rect = svg.getBoundingClientRect();
    const mx = ((e.clientX - rect.left) / rect.width) * 448;
    const my = ((e.clientY - rect.top) / rect.height) * 440;

    circles.forEach(({ el, cx, cy, val }) => {
      const dist = Math.hypot(cx - mx, cy - my);
      if (dist < 85) {
        const boost = (1 - dist / 85) * (val === 2 ? 2.4 : 1.8);
        const baseR = parseFloat(el.getAttribute('data-base-r'));
        el.setAttribute('r', (baseR + boost).toFixed(2));
      } else {
        el.setAttribute('r', el.getAttribute('data-base-r'));
      }
    });
  });

  svg.addEventListener('pointerleave', () => {
    circles.forEach(({ el }) => {
      el.setAttribute('r', el.getAttribute('data-base-r'));
    });
  });
}

function initHalftoneBackdrop() {
  const canvas = document.getElementById('playground-halftone');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  function draw() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.clientWidth || 1200;
    const h = canvas.clientHeight || 460;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const isDark = document.documentElement.classList.contains('dark');
    ctx.fillStyle = isDark ? 'rgba(255,255,255,0.16)' : 'rgba(10,10,10,0.13)';

    const spacing = 14;
    const cx = w / 2;
    const cy = h / 2;
    const maxD = Math.hypot(cx, cy);

    for (let y = spacing / 2; y < h; y += spacing) {
      for (let x = spacing / 2; x < w; x += spacing) {
        const dx = x - cx;
        const dy = y - cy;
        const dist = Math.hypot(dx, dy);
        const angle = Math.atan2(dy, dx);
        const swirl = Math.sin(dist * 0.032 - angle * 3) * 0.5 + 0.5;
        const fade = Math.min(1, Math.max(0.15, (dist / maxD) * 1.15));
        const r = Math.max(0.5, swirl * fade * 2.5);
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  draw();
  window.addEventListener('resize', draw, { passive: true });
  const observer = new MutationObserver(draw);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
}

function initCommunityDither() {
  const canvas = document.getElementById('community-dither');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  function draw() {
    const w = canvas.clientWidth || 300;
    const h = canvas.clientHeight || 80;
    canvas.width = w;
    canvas.height = h;
    ctx.clearRect(0, 0, w, h);

    const isDark = document.documentElement.classList.contains('dark');
    ctx.fillStyle = isDark ? 'rgba(0,0,0,0.22)' : 'rgba(255,255,255,0.25)';

    const step = 6;
    for (let y = 0; y < h; y += step) {
      for (let x = 0; x < w; x += step) {
        const edge = Math.abs(x / w - 0.5) * 2;
        if ((x + y) % 12 === 0 || (edge > 0.55 && Math.sin(x * 0.3 + y * 0.2) > 0.1)) {
          ctx.fillRect(x, y, 2, 2);
        }
      }
    }
  }

  draw();
  window.addEventListener('resize', draw, { passive: true });
  const observer = new MutationObserver(draw);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
}

function initScrambleButtons() {
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion) return;

  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  document.querySelectorAll('[data-scramble]').forEach((el) => {
    const labelEl = el.querySelector('.scramble-label') || el;
    let rafId = null;

    el.addEventListener('mouseenter', () => {
      const targetText = labelEl.textContent;
      if (!targetText || targetText.length > 32) return;
      let frame = 0;
      const totalFrames = 12;
      if (rafId) cancelAnimationFrame(rafId);

      const step = () => {
        frame++;
        const progress = frame / totalFrames;
        const resolved = Math.floor(progress * targetText.length);
        let out = '';
        for (let i = 0; i < targetText.length; i++) {
          const ch = targetText[i];
          if (i < resolved || ch === ' ' || ch === '↗' || ch === '→') {
            out += ch;
          } else {
            out += chars[Math.floor(Math.random() * chars.length)];
          }
        }
        labelEl.textContent = out;
        if (frame < totalFrames) {
          rafId = requestAnimationFrame(step);
        } else {
          labelEl.textContent = targetText;
        }
      };

      rafId = requestAnimationFrame(step);
    });
  });
}

function initFaqAccordion() {
  const items = document.querySelectorAll('.faq-item');
  if (!items.length) return;

  items.forEach((item) => {
    const trigger = item.querySelector('.faq-trigger');
    if (!trigger) return;

    trigger.addEventListener('click', () => {
      const willOpen = !item.classList.contains('open');
      items.forEach((other) => {
        other.classList.remove('open');
        const t = other.querySelector('.faq-trigger');
        if (t) t.setAttribute('aria-expanded', 'false');
      });
      if (willOpen) {
        item.classList.add('open');
        trigger.setAttribute('aria-expanded', 'true');
      }
    });
  });
}

function initNaviableTabs() {
  const tabs = document.querySelectorAll('[data-naviable-tab]');
  const panels = document.querySelectorAll('[data-naviable-panel]');
  if (!tabs.length) return;

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const key = tab.getAttribute('data-naviable-tab');
      tabs.forEach((t) => t.classList.toggle('active', t === tab));
      panels.forEach((p) => {
        p.classList.toggle('hidden', p.getAttribute('data-naviable-panel') !== key);
      });
    });
  });
}

function initSpotlightPrompt() {
  const input = document.getElementById('spotlight-input');
  const sendBtn = document.getElementById('spotlight-send');
  const randomBtn = document.getElementById('spotlight-random');
  const responseBox = document.getElementById('spotlight-response');
  const responseTag = document.getElementById('spotlight-response-tag');
  const responseBody = document.getElementById('spotlight-response-body');
  const quickBtns = document.querySelectorAll('[data-prompt-topic]');

  if (!input || !sendBtn || !responseBox || !responseBody) return;

  const knowledge = {
    naviable: {
      prompt: 'What are you currently building on naviable.id?',
      tag: 'ON BUILD · naviable.id',
      en: 'naviable.id is a curated student competition directory and team-finder platform for SMA, SMK, MA, and college students in Indonesia. Every registration link is checked manually, plus it includes an SMK major filter, free/national filters, and a cross-school team finder.',
      id: 'naviable.id adalah platform kurasi info lomba dan cari tim untuk pelajar SMA/SMK/MA hingga mahasiswa di Indonesia. Semua tautan pendaftaran dicek satu per satu, dilengkapi filter jurusan SMK, filter lomba gratis, dan pencarian teman tim lintas sekolah.'
    },
    garuda: {
      prompt: 'Tell me about your role at Garuda Hacks',
      tag: 'DEC 2026 — PRESENT · GARUDA HACKS',
      en: 'At Garuda Hacks (Dec 2026 — Present), I serve on the Partnership team — reaching out to and securing sponsors, communities, and strategic partners to support the hackathon.',
      id: 'Di Garuda Hacks (Des 2026 — sekarang), saya bergabung di tim Partnership — mencari dan menjalin kerja sama dengan sponsor, komunitas, serta mitra untuk mendukung terselenggaranya acara Garuda Hacks.'
    },
    hackclub: {
      prompt: 'What did you do at Hack Club?',
      tag: 'SEP 2026 — NOV 2026 · HACK CLUB',
      en: 'I was a Co-Organizer at Hack Club from September to November 2026, acting as Project Officer — drafting the full event rundown and ensuring every session and segment ran smoothly on schedule.',
      id: 'Saya menjadi Co-Organizer di Hack Club (September – November 2026) sebagai Project Officer — menyusun rundown acara serta memastikan seluruh rangkaian kegiatan berjalan sesuai semestinya.'
    },
    aeterna: {
      prompt: 'How did Aeterna AI win 3rd place at Hacktivate 2026?',
      tag: 'PROJECT · AETERNA AI',
      en: 'Aeterna AI forecasts municipal waste generation across DKI Jakarta using FastAPI, Scikit-learn, and Chronos T5 time-series modeling to help optimize fleet dispatch. It won 3rd Place at Hacktivate 2026 (Kalla Institute) and reached Finalist at AI Open Innovation Challenge 2026.',
      id: 'Aeterna AI memprediksi volume timbulan sampah di DKI Jakarta memakai FastAPI, Scikit-learn, dan Chronos T5 untuk mendukung penjadwalan armada. Proyek ini meraih Juara 3 Hacktivate 2026 (Kalla Institute) dan Finalis AI Open Innovation Challenge 2026.'
    },
    pykasi: {
      prompt: 'What is PyKasi?',
      tag: 'PROJECT · PYKASI',
      en: 'PyKasi is an experimental programming language built from scratch in Python using PLY (Lex-Yacc) with custom tokenization, AST parsing, and Bekasi-dialect syntax keywords like bocah, cetak, kalo, and muter.',
      id: 'PyKasi adalah bahasa pemrograman eksperimental yang dibuat dari nol memakai Python & PLY (Lex-Yacc) dengan sintaks berdialek Bekasi seperti bocah, cetak, kalo, dan muter.'
    },
    stack: {
      prompt: 'What stack do you usually ship with?',
      tag: 'TOOLBOX · FARILtau72',
      en: 'Mostly Python (FastAPI, Flask, PLY, Scikit-learn, Pandas), JavaScript/HTML/CSS for web products, SQL/NoSQL (MariaDB, MySQL, TiDB, SQLite, MongoDB), and Git/Vercel/Google Cloud for shipping.',
      id: 'Utamanya Python (FastAPI, Flask, PLY, Scikit-learn, Pandas), JavaScript/HTML/CSS untuk produk web, basis data MariaDB/MySQL/TiDB/SQLite/MongoDB, serta Git/Vercel/Google Cloud.'
    }
  };

  const keys = Object.keys(knowledge);
  let lastKey = 'naviable';

  function getLang() {
    return localStorage.getItem('faril_lang') === 'id' ? 'id' : 'en';
  }

  function showAnswer(key) {
    const entry = knowledge[key];
    if (!entry) return;
    lastKey = key;
    const lang = getLang();
    responseTag.textContent = entry.tag;
    responseBody.textContent = entry[lang];
    responseBox.classList.remove('hidden');
  }

  function matchQuery(text) {
    const q = text.toLowerCase();
    if (q.includes('garuda') || q.includes('partner')) return 'garuda';
    if (q.includes('hack club') || q.includes('hackclub') || q.includes('rundown') || q.includes('officer') || q.includes('co org')) return 'hackclub';
    if (q.includes('aeterna') || q.includes('hacktivate') || q.includes('sampah') || q.includes('waste')) return 'aeterna';
    if (q.includes('pykasi') || q.includes('bekasi') || q.includes('compiler') || q.includes('ply')) return 'pykasi';
    if (q.includes('stack') || q.includes('tech') || q.includes('python') || q.includes('skill')) return 'stack';
    return 'naviable';
  }

  quickBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-prompt-topic');
      if (knowledge[key]) {
        input.value = knowledge[key].prompt;
        showAnswer(key);
      }
    });
  });

  if (randomBtn) {
    randomBtn.addEventListener('click', () => {
      const others = keys.filter((k) => k !== lastKey);
      const pick = others[Math.floor(Math.random() * others.length)];
      input.value = knowledge[pick].prompt;
      showAnswer(pick);
    });
  }

  const submit = () => {
    const val = input.value.trim();
    const key = val ? matchQuery(val) : 'naviable';
    if (!val) input.value = knowledge.naviable.prompt;
    showAnswer(key);
  };

  sendBtn.addEventListener('click', submit);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  });
}
