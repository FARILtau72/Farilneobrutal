/**
 * Visual Systems:
 * - Hero dot-matrix "F" SVG (autonomous pulse wave + cursor ripple)
 * - Footer dot-grid canvas (autonomous shimmering wave + cursor ripple)
 * - Playground halftone dot canvas
 * - Community dark tile pixel dither canvas
 * - Hover text-scramble on CTA buttons
 * - Single-open FAQ accordion
 * - naviable.id feature preview tabs
 * - Interactive spotlight prompt card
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
  const rows = 13;
  const cols = 13;
  const gapX = 33;
  const gapY = 33;
  const offsetX = 26;
  const offsetY = 22;

  svg.innerHTML = '';
  const dots = [];

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const val = pattern[r][c];
      const cx = offsetX + c * gapX;
      const cy = offsetY + r * gapY;
      const circle = document.createElementNS(ns, 'circle');
      circle.setAttribute('cx', cx);
      circle.setAttribute('cy', cy);

      let baseR = 3.5;
      if (val === 2) {
        baseR = 9.5;
        circle.setAttribute('fill', '#0a0a0a');
        circle.setAttribute('data-tone', 'ink');
      } else if (val === 1) {
        baseR = 6.5;
        circle.setAttribute('fill', '#d4d4d4');
        circle.setAttribute('data-tone', 'mid');
      } else {
        circle.setAttribute('fill', '#e5e5e5');
        circle.setAttribute('data-tone', 'soft');
      }

      circle.setAttribute('r', String(baseR));
      svg.appendChild(circle);
      dots.push({ el: circle, cx, cy, r, c, val, baseR, curR: baseR, curOpacity: 1 });
    }
  }

  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion) return;

  let pointer = { x: -9999, y: -9999, active: false };
  let isVisible = true;
  let rafId = null;

  svg.addEventListener('pointermove', (e) => {
    const rect = svg.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 448;
    pointer.y = ((e.clientY - rect.top) / rect.height) * 440;
    pointer.active = true;
  });

  svg.addEventListener('pointerleave', () => {
    pointer.active = false;
  });

  function render(now) {
    if (!isVisible) {
      rafId = null;
      return;
    }

    const t = now * 0.0022;
    for (let i = 0; i < dots.length; i++) {
      const d = dots[i];

      // Animation 1: autonomous diagonal breathing wave
      const wave = Math.sin(d.r * 0.45 + d.c * 0.35 - t);
      const ambientBoost = d.val === 2 ? wave * 0.9 : d.val === 1 ? wave * 0.85 : wave * 0.55;
      const ambientOpacity = d.val === 2 ? 0.92 + wave * 0.08 : 0.72 + wave * 0.25;

      // Animation 2: cursor proximity ripple
      let cursorBoost = 0;
      let cursorOpacity = 0;
      if (pointer.active) {
        const dist = Math.hypot(d.cx - pointer.x, d.cy - pointer.y);
        if (dist < 105) {
          const strength = 1 - dist / 105;
          const ease = strength * strength;
          cursorBoost = ease * (d.val === 2 ? 3.2 : 3.6);
          cursorOpacity = ease * 0.28;
        }
      }

      const targetR = Math.max(1.8, d.baseR + ambientBoost + cursorBoost);
      const targetOpacity = Math.min(1, Math.max(0.35, ambientOpacity + cursorOpacity));

      // Smooth lerp damping
      d.curR += (targetR - d.curR) * 0.16;
      d.curOpacity += (targetOpacity - d.curOpacity) * 0.16;

      d.el.setAttribute('r', d.curR.toFixed(2));
      d.el.setAttribute('opacity', d.curOpacity.toFixed(2));
    }

    rafId = requestAnimationFrame(render);
  }

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      isVisible = entries[0].isIntersecting;
      if (isVisible && !rafId) rafId = requestAnimationFrame(render);
    }, { threshold: 0.05 });
    io.observe(svg);
  }

  rafId = requestAnimationFrame(render);
}

function initFooterDots() {
  const canvas = document.getElementById('footer-dots');
  if (!canvas) return;
  const footer = canvas.closest('.site-footer');
  const ctx = canvas.getContext('2d');
  if (!ctx || !footer) return;

  const spacing = 16;
  let width = 0;
  let height = 0;
  let isVisible = true;
  let rafId = null;

  const pointer = { x: -9999, y: -9999, tx: -9999, ty: -9999, active: false, strength: 0 };
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = footer.clientWidth || window.innerWidth;
    height = footer.clientHeight || 420;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (reduceMotion) drawFrame(0);
  }

  function drawFrame(now) {
    ctx.clearRect(0, 0, width, height);
    const t = now * 0.0016;

    // Smoothly track cursor
    pointer.x += (pointer.tx - pointer.x) * 0.14;
    pointer.y += (pointer.ty - pointer.y) * 0.14;
    const targetStrength = pointer.active ? 1 : 0;
    pointer.strength += (targetStrength - pointer.strength) * 0.08;

    const radius = 150;
    const cols = Math.ceil(width / spacing);
    const rows = Math.ceil(height / spacing);

    for (let r = 0; r <= rows; r++) {
      const y = r * spacing + 8;
      for (let c = 0; c <= cols; c++) {
        const x = c * spacing + 8;

        // Animation 1: autonomous diagonal shimmering wave
        const wave = Math.sin(x * 0.017 + y * 0.021 - t * 1.35) * 0.5 + 0.5;
        const sparkle = Math.pow(Math.max(0, Math.sin(c * 0.65 - r * 0.4 + t * 0.9)), 6);
        let alpha = 0.055 + wave * 0.09 + sparkle * 0.09;
        let dotR = 0.95 + wave * 0.25 + sparkle * 0.25;

        // Animation 2: cursor-reactive brighten & scale ripple
        if (pointer.strength > 0.01) {
          const dist = Math.hypot(x - pointer.x, y - pointer.y);
          if (dist < radius) {
            const p = (1 - dist / radius) * pointer.strength;
            const ease = p * p;
            alpha += ease * 0.62;
            dotR += ease * 1.45;
          }
        }

        ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(0.88, alpha).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(x, y, dotR, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function loop(now) {
    if (!isVisible) {
      rafId = null;
      return;
    }
    drawFrame(now);
    rafId = requestAnimationFrame(loop);
  }

  footer.addEventListener('pointermove', (e) => {
    const rect = footer.getBoundingClientRect();
    pointer.tx = e.clientX - rect.left;
    pointer.ty = e.clientY - rect.top;
    if (!pointer.active) {
      pointer.x = pointer.tx;
      pointer.y = pointer.ty;
    }
    pointer.active = true;
  });

  footer.addEventListener('pointerleave', () => {
    pointer.active = false;
  });

  resize();
  window.addEventListener('resize', resize, { passive: true });

  if (!reduceMotion) {
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        isVisible = entries[0].isIntersecting;
        if (isVisible && !rafId) rafId = requestAnimationFrame(loop);
      }, { threshold: 0.01 });
      io.observe(footer);
    }
    rafId = requestAnimationFrame(loop);
  }
}

function initHalftoneBackdrop() {
  const canvas = document.getElementById('playground-halftone');
  if (!canvas) return;
  const stage = canvas.closest('.playground-stage') || canvas.parentElement;
  const ctx = canvas.getContext('2d');
  if (!ctx || !stage) return;

  const spacing = 14;
  let w = 0;
  let h = 0;
  let isVisible = true;
  let rafId = null;

  const pointer = { x: -9999, y: -9999, tx: -9999, ty: -9999, active: false, strength: 0 };
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = stage.clientWidth || canvas.clientWidth || 1200;
    h = stage.clientHeight || canvas.clientHeight || 460;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (reduceMotion) drawFrame(0);
  }

  function drawFrame(now) {
    ctx.clearRect(0, 0, w, h);

    const t = now * 0.0014;
    pointer.x += (pointer.tx - pointer.x) * 0.14;
    pointer.y += (pointer.ty - pointer.y) * 0.14;
    const targetStrength = pointer.active ? 1 : 0;
    pointer.strength += (targetStrength - pointer.strength) * 0.08;

    const isDark = document.documentElement.classList.contains('dark');
    const rgb = isDark ? '255,255,255' : '10,10,10';

    const cx = w / 2;
    const cy = h / 2;
    const maxD = Math.hypot(cx, cy) || 1;
    const hoverRadius = 160;

    for (let y = spacing / 2; y < h; y += spacing) {
      for (let x = spacing / 2; x < w; x += spacing) {
        const dx = x - cx;
        const dy = y - cy;
        const dist = Math.hypot(dx, dy);
        const angle = Math.atan2(dy, dx);

        // Animation 1: autonomous rotating spiral halftone wave
        const swirl = Math.sin(dist * 0.032 - angle * 3 - t * 1.1) * 0.5 + 0.5;
        const fade = Math.min(1, Math.max(0.18, (dist / maxD) * 1.18));
        let r = Math.max(0.55, swirl * fade * 2.5);
        let alpha = isDark ? 0.06 + swirl * fade * 0.14 : 0.05 + swirl * fade * 0.13;

        // Animation 2: cursor-reactive swell and contrast ripple
        if (pointer.strength > 0.01) {
          const pDist = Math.hypot(x - pointer.x, y - pointer.y);
          if (pDist < hoverRadius) {
            const p = (1 - pDist / hoverRadius) * pointer.strength;
            const ease = p * p;
            r += ease * 2.2;
            alpha += ease * (isDark ? 0.36 : 0.32);
          }
        }

        ctx.fillStyle = `rgba(${rgb}, ${Math.min(0.65, alpha).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function loop(now) {
    if (!isVisible) {
      rafId = null;
      return;
    }
    drawFrame(now);
    rafId = requestAnimationFrame(loop);
  }

  stage.addEventListener('pointermove', (e) => {
    const rect = stage.getBoundingClientRect();
    pointer.tx = e.clientX - rect.left;
    pointer.ty = e.clientY - rect.top;
    if (!pointer.active) {
      pointer.x = pointer.tx;
      pointer.y = pointer.ty;
    }
    pointer.active = true;
  });

  stage.addEventListener('pointerleave', () => {
    pointer.active = false;
  });

  resize();
  window.addEventListener('resize', resize, { passive: true });

  const observer = new MutationObserver(() => {
    if (reduceMotion) drawFrame(0);
  });
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

  if (!reduceMotion) {
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        isVisible = entries[0].isIntersecting;
        if (isVisible && !rafId) rafId = requestAnimationFrame(loop);
      }, { threshold: 0.01 });
      io.observe(stage);
    }
    rafId = requestAnimationFrame(loop);
  }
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
      prompt: 'What is naviable.id?',
      tag: 'naviable.id',
      en: 'A competition directory and team finder for SMA, SMK, MA, and college students in Indonesia. Registration links are checked before listing, with filters by SMK major, free entry, and a team finder across schools.',
      id: 'Tempat cari info lomba dan teman tim lintas sekolah buat SMA, SMK, MA, sampai mahasiswa. Semua link daftar dicek dulu, lengkap sama filter jurusan SMK dan lomba gratis.'
    },
    garuda: {
      prompt: 'What do you do at Garuda Hacks?',
      tag: 'Garuda Hacks · Dec 2026 - Present',
      en: 'I handle partnerships. Mostly finding and reaching out to sponsors, communities, and partners who want to support the event.',
      id: 'Di Garuda Hacks saya pegang partnership. Tugasnya nyari dan ngontak sponsor atau mitra buat mendukung jalannya acara.'
    },
    hackclub: {
      prompt: 'What was your role at Hack Club?',
      tag: 'Hack Club · Sep - Nov 2026',
      en: 'Co-Organizer and Project Officer. I wrote the event rundown and kept every part of the event running on time.',
      id: 'Co-Organizer dan Project Officer. Bikin rundown acara dan mastiin semua rangkaian kegiatan jalan sesuai rencana.'
    },
    aeterna: {
      prompt: 'Tell me about Aeterna AI',
      tag: 'Aeterna AI · 3rd Place Hacktivate 2026',
      en: 'A waste volume forecasting app for DKI Jakarta built with FastAPI, Scikit-learn, and Chronos T5. Won 3rd Place at Hacktivate 2026 (Kalla Institute) and reached Finalist at AI Open Innovation Challenge 2026.',
      id: 'Aplikasi prediksi volume sampah DKI Jakarta pakai FastAPI, Scikit-learn, dan Chronos T5. Juara 3 Hacktivate 2026 (Kalla Institute) dan Finalis AI Open Innovation Challenge 2026.'
    },
    pykasi: {
      prompt: 'What is PyKasi?',
      tag: 'PyKasi · Python PLY',
      en: 'A toy programming language written in Python using PLY (Lex-Yacc). Keywords use Bekasi slang like bocah, cetak, kalo, and muter.',
      id: 'Bahasa pemrograman iseng pakai Python dan PLY (Lex-Yacc). Keyword-nya pakai bahasa Bekasi kayak bocah, cetak, kalo, dan muter.'
    },
    stack: {
      prompt: 'What stack do you usually use?',
      tag: 'Tools & stack',
      en: 'Python (FastAPI, Flask, PLY, Scikit-learn, Pandas), JavaScript/HTML/CSS, SQL/NoSQL (MariaDB, MySQL, TiDB, SQLite, MongoDB), Git, Vercel, and Google Cloud.',
      id: 'Python (FastAPI, Flask, PLY, Scikit-learn, Pandas), JavaScript/HTML/CSS, database (MariaDB, MySQL, TiDB, SQLite, MongoDB), Git, Vercel, dan Google Cloud.'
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
