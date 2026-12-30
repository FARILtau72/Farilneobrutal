/**
 * Interactive Project Simulators:
 * - Aeterna AI forecast simulator
 * - PyKasi interpreter
 * - QR Attendance scanner
 * - TV Slideshow RPL
 */

function initAeternaSimulator() {
  const districtSelect = document.getElementById('aeterna-district');
  const tempSlider = document.getElementById('aeterna-temp');
  const tempValLabel = document.getElementById('aeterna-temp-val');
  const eventSelect = document.getElementById('aeterna-event');

  const metricVolume = document.getElementById('aeterna-metric-volume');
  const metricTrucks = document.getElementById('aeterna-metric-trucks');
  const metricConfidence = document.getElementById('aeterna-metric-confidence');
  const barContainer = document.getElementById('aeterna-bar-chart');

  if (!districtSelect || !tempSlider || !barContainer) return;

  const districtBase = {
    'Jakarta Pusat': 1420,
    'Jakarta Selatan': 2180,
    'Jakarta Barat': 1980,
    'Jakarta Timur': 2350,
    'Jakarta Utara': 1650
  };

  function updatePrediction() {
    const dist = districtSelect.value || 'Jakarta Selatan';
    const base = districtBase[dist] || 2000;
    const tempVal = parseInt(tempSlider.value, 10);
    const hasEvent = eventSelect && eventSelect.value === 'yes';

    const tempFactor = 1 + (tempVal - 28) * 0.015;
    const eventFactor = hasEvent ? 1.22 : 1.0;
    const predictedTons = Math.round(base * tempFactor * eventFactor);
    const trucksNeeded = Math.ceil(predictedTons / 12);
    // Deterministic confidence estimate based on temperature deviation
    const confidence = (94.6 - Math.abs(tempVal - 30) * 0.22 - (hasEvent ? 0.8 : 0)).toFixed(1);

    if (metricVolume) metricVolume.textContent = `${predictedTons.toLocaleString()} t`;
    if (metricTrucks) metricTrucks.textContent = `${trucksNeeded} units`;
    if (metricConfidence) metricConfidence.textContent = `${confidence}%`;

    barContainer.innerHTML = '';
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    days.forEach((day, idx) => {
      const variation = 1 + Math.sin(idx + tempVal * 0.2) * 0.15;
      const dayTons = Math.round(predictedTons * variation);
      const heightPercent = Math.min(100, Math.max(18, (dayTons / (base * 1.48)) * 100));

      const barWrap = document.createElement('div');
      barWrap.className = 'sim-bar-col';
      barWrap.innerHTML = `
        <div class="sim-bar-track">
          <div class="sim-bar-fill" style="height: ${heightPercent}%;"></div>
          <span class="sim-bar-tip">${dayTons.toLocaleString()}t</span>
        </div>
        <span class="font-mono" style="font-size:0.66rem; color: var(--ink-muted);">${day}</span>
      `;
      barContainer.appendChild(barWrap);
    });
  }

  districtSelect.addEventListener('change', updatePrediction);
  tempSlider.addEventListener('input', () => {
    if (tempValLabel) tempValLabel.textContent = `${tempSlider.value}°C`;
    updatePrediction();
  });
  if (eventSelect) eventSelect.addEventListener('change', updatePrediction);

  updatePrediction();
}

function initPykasiSimulator() {
  const codeSelect = document.getElementById('pykasi-sample-select');
  const codeDisplay = document.getElementById('pykasi-code-display');
  const runBtn = document.getElementById('pykasi-run-btn');
  const outputDisplay = document.getElementById('pykasi-terminal-output');

  if (!codeSelect || !codeDisplay || !runBtn || !outputDisplay) return;

  const samples = {
    hello: {
      code: `// PyKasi 0.1 - Syntax Bekasi Asli\nbocah nama = "Faril Putra Pratama"\nbocah kota = "Bekasi"\n\ncetak("Halo bray! Kenalin nama gua: " + nama)\ncetak("Asal dari: " + kota)\ncetak("Status: Mahir Python & PLY Lexer")`,
      output: `[PYKASI INTERPRETER v1.0.2]\n> Parsing tokens with PLY (Lex-Yacc)...\n> AST validated.\n\nHalo bray! Kenalin nama gua: Faril Putra Pratama\nAsal dari: Bekasi\nStatus: Mahir Python & PLY Lexer\n\n[Exit Code 0]`
    },
    loop: {
      code: `// Perulangan khas Bekasi\nbocah kopi = 3\n\nmuter kopi > 0 {\n    cetak("Sruput kopi lu slur! Sisa: " + kopi)\n    kopi = kopi - 1\n}\ncetak("Kopi abis, gaskeun ngoding sistem!")`,
      output: `[PYKASI INTERPRETER v1.0.2]\n> Executing while-loop AST node...\n\nSruput kopi lu slur! Sisa: 3\nSruput kopi lu slur! Sisa: 2\nSruput kopi lu slur! Sisa: 1\nKopi abis, gaskeun ngoding sistem!\n\n[Exit Code 0]`
    },
    condition: {
      code: `// Logika Percabangan Kalem\nbocah skill = "FastAPI"\n\nkalo skill == "FastAPI" {\n    cetak("Bikin backend kenceng parah!")\n} laennya {\n    cetak("Gaskeun belajar lagi tong!")\n}`,
      output: `[PYKASI INTERPRETER v1.0.2]\n> Evaluating branch condition...\n\nBikin backend kenceng parah!\n\n[Exit Code 0]`
    }
  };

  codeSelect.addEventListener('change', () => {
    const val = codeSelect.value;
    if (samples[val]) {
      codeDisplay.textContent = samples[val].code;
      outputDisplay.textContent = '// Press Run to execute...';
    }
  });

  runBtn.addEventListener('click', () => {
    outputDisplay.textContent = '> Lexing and parsing PyKasi source...';
    setTimeout(() => {
      const val = codeSelect.value;
      if (samples[val]) {
        outputDisplay.textContent = samples[val].output;
      }
    }, 280);
  });
}

function initQrAttendanceSimulator() {
  const scanBtn = document.getElementById('qr-scan-trigger');
  const statusBadge = document.getElementById('qr-scan-status');
  const tableBody = document.getElementById('qr-log-tbody');

  if (!scanBtn || !statusBadge || !tableBody) return;

  const mockStudents = [
    { name: 'Faril Putra Pratama', cls: 'XII RPL 1', status: 'Present' },
    { name: 'Ahmad Faisal', cls: 'XII RPL 1', status: 'Present' },
    { name: 'Nabila Rahma', cls: 'XII RPL 2', status: 'Present' },
    { name: 'Rizky Alamsyah', cls: 'XII RPL 1', status: 'Present' }
  ];

  let idx = 0;

  scanBtn.addEventListener('click', () => {
    statusBadge.textContent = 'Scanning...';

    setTimeout(() => {
      const student = mockStudents[idx % mockStudents.length];
      idx++;
      const time = new Date().toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      });

      statusBadge.textContent = `Verified · ${student.name}`;

      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td class="font-mono" style="font-size:0.72rem; color: var(--ink-muted);">${time}</td>
        <td style="font-weight:500; color: var(--ink);">${student.name}</td>
        <td>${student.cls}</td>
        <td style="text-align:right;"><span class="chip chip-neutral">${student.status}</span></td>
      `;

      tableBody.insertBefore(tr, tableBody.firstChild);
      if (tableBody.children.length > 4) {
        tableBody.removeChild(tableBody.lastChild);
      }
    }, 320);
  });
}

function initTvSlideshowSimulator() {
  const slides = document.querySelectorAll('.tv-slide-item');
  const prevBtn = document.getElementById('tv-slide-prev');
  const nextBtn = document.getElementById('tv-slide-next');
  const indicator = document.getElementById('tv-slide-indicator');

  if (!slides.length || !prevBtn || !nextBtn) return;

  let current = 0;

  function showSlide(index) {
    slides.forEach((s, idx) => {
      s.classList.toggle('hidden', idx !== index);
    });
    if (indicator) {
      indicator.textContent = `${index + 1} / ${slides.length}`;
    }
  }

  prevBtn.addEventListener('click', () => {
    current = (current - 1 + slides.length) % slides.length;
    showSlide(current);
  });

  nextBtn.addEventListener('click', () => {
    current = (current + 1) % slides.length;
    showSlide(current);
  });

  showSlide(0);
}
