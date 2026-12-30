/**
 * Interactive CLI Terminal Drawer ($ faril --cli)
 */
function initCliDrawer() {
  const drawer = document.getElementById('cli-drawer');
  const triggerBtn = document.getElementById('cli-trigger-btn');
  const footerTrigger = document.getElementById('footer-cli-btn');
  const closeBtn = document.getElementById('cli-close-btn');
  const input = document.getElementById('cli-input');
  const output = document.getElementById('cli-output');

  if (!drawer || !input || !output) return;

  function toggleCli() {
    drawer.classList.toggle('active');
    if (drawer.classList.contains('active')) {
      input.focus();
    }
  }

  if (triggerBtn) triggerBtn.addEventListener('click', toggleCli);
  if (footerTrigger) footerTrigger.addEventListener('click', toggleCli);
  if (closeBtn) closeBtn.addEventListener('click', toggleCli);

  window.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.key === '/') {
      e.preventDefault();
      toggleCli();
    } else if (e.key === 'Escape' && drawer.classList.contains('active')) {
      drawer.classList.remove('active');
    }
  });

  input.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter') return;
    const val = input.value.trim().toLowerCase();
    input.value = '';
    if (!val) return;

    appendOutput(`$ ${val}`, 'cmd');

    switch (val) {
      case 'help':
        appendOutput(`Commands:
  about        background & current focus
  naviable     currently building project
  experience   work, events & community roles
  projects     flagship work & hackathon entries
  awards       verifiable honors & scholarships
  skills       stack & tools
  contact      links & email
  clear        clear terminal
  exit         close drawer`);
        break;

      case 'about':
        appendOutput(`Faril Putra Pratama (FARILtau72)
Location : Bekasi, Indonesia
School   : SMKS Taruna Bangsa (Software Engineering)
Building : naviable.id`);
        break;

      case 'naviable':
        appendOutput(`naviable.id — Currently Building (On Build)
Curated student competition directory & team-finder platform
for SMA, SMK, MA, and college students in Indonesia.
URL: https://naviable.id`);
        break;

      case 'projects':
        appendOutput(`Selected Work:
0. naviable.id   [ON BUILD] Student competitions & team finder
1. Aeterna AI    Waste forecasting (FastAPI, Chronos T5)
2. PyKasi        Bekasi-dialect language (Python PLY Lex-Yacc)
3. QR Attendance School attendance scanner (Flask, TiDB)
4. TV Slideshow  RPL digital signage (HTML, JS)`);
        break;

      case 'experience':
        appendOutput(`Experience:
- Garuda Hacks      : Partnership (Dec 2026 - Present)
- Hack Club         : Co-Organizer / Project Officer (Sep 2026 - Nov 2026)
- CV Mandiri Utama  : System Developer & Inventory Specialist (2026 - Present)
- Unit Produksi RPL : Developer / Member (2025 - Present)
- Cosmic Security   : Volunteer Staff / Community Contributor (2026 - Present)`);
        break;

      case 'awards':
        appendOutput(`Milestones:
- 3rd Place — Hacktivate 2026 (Aeterna AI · Kalla Institute)
- Finalist  — AI Open Innovation Challenge 2026 (Pemprov DKI & PresUniv)
- 100% Scholarship — CodeLamp IT Auditor (93.45 / 100 · MASTERED)
- #2 HTML Developer in Bekasi (Stardev Verified)
- Silver Medal — Informatics Computing 2024 (MTs Annajah)`);
        break;

      case 'skills':
        appendOutput(`Languages : Python, JavaScript, HTML, CSS
Backend   : FastAPI, Flask, REST APIs
AI / Data : Scikit-learn, Chronos T5, Pandas, NumPy, PLY
Databases : MariaDB, MySQL, TiDB, SQLite, MongoDB
Tools     : Git, GitHub, Postman, Vercel, Google Cloud`);
        break;

      case 'contact':
        appendOutput(`Email    : farilpratamap@gmail.com
GitHub   : https://github.com/FARILtau72
LinkedIn : https://www.linkedin.com/in/faril-putra-pratama-81561a280
Web      : https://naviable.id`);
        break;

      case 'clear':
        output.innerHTML = '';
        return;

      case 'exit':
        drawer.classList.remove('active');
        return;

      default:
        appendOutput(`Unknown command: "${val}". Type "help".`, 'err');
        break;
    }

    output.scrollTop = output.scrollHeight;
  });

  function appendOutput(text, kind = '') {
    const div = document.createElement('div');
    div.className = `cli-line ${kind}`.trim();
    div.textContent = text;
    output.appendChild(div);
  }
}
