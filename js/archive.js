/**
 * GitHub Repository Archive & Live Search/Filter
 * Renders crisp hairline index cells from ./data/repos.json.
 */
let allRepositories = [];

async function initRepoArchive() {
  const container = document.getElementById('repo-archive-grid');
  const searchInput = document.getElementById('repo-search-input');
  const filterPills = document.querySelectorAll('.repo-filter-btn');
  const countBadge = document.getElementById('repo-count-badge');
  const toggleBtn = document.getElementById('repo-toggle-more');

  if (!container) return;

  try {
    const res = await fetch('./data/repos.json');
    if (res.ok) {
      allRepositories = await res.json();
    }
  } catch (err) {
    console.warn('Local repos.json could not be loaded, using fallback:', err);
  }

  if (!allRepositories || allRepositories.length === 0) {
    allRepositories = [
      { name: 'pykasi', language: 'Python', description: 'Bahasa pemrograman berbasis Python dengan sintaks khas Bekasi', url: 'https://github.com/FARILtau72/pykasi', stars: 0 },
      { name: 'Qrcode', language: 'HTML', description: 'Sistem absensi berbasis QR code dan rekap data', url: 'https://github.com/FARILtau72/Qrcode', stars: 0 },
      { name: 'bultang-tb', language: 'Python', description: 'Aplikasi manajemen turnamen bulutangkis SMK Taruna Bangsa', url: 'https://github.com/FARILtau72/bultang-tb', stars: 1 },
      { name: 'eyed-2.0', language: 'HTML', description: 'Upgrade sistem absensi deteksi wajah berbasis web', url: 'https://github.com/FARILtau72/eyed-2.0', stars: 0 },
      { name: 'Fedxi', language: 'Python', description: 'Aplikasi Python untuk manipulasi dan pengeditan foto digital', url: 'https://github.com/FARILtau72/Fedxi', stars: 0 },
      { name: 'slideshow', language: 'HTML', description: 'TV Slideshow untuk informasi Rekayasa Perangkat Lunak', url: 'https://github.com/FARILtau72/slideshow', stars: 0 }
    ];
  }

  let activeCategory = 'all';
  let showAll = false;

  function renderRepos() {
    const query = (searchInput ? searchInput.value : '').toLowerCase().trim();

    const filtered = allRepositories.filter((r) => {
      const hay = `${r.name} ${r.description || ''} ${r.language || ''}`.toLowerCase();
      if (query && !hay.includes(query)) return false;

      const lang = (r.language || '').toLowerCase();
      const lowerName = (r.name || '').toLowerCase();
      const lowerDesc = (r.description || '').toLowerCase();

      if (activeCategory === 'all') return true;
      if (activeCategory === 'python') return lang === 'python';
      if (activeCategory === 'web') return ['html', 'javascript', 'astro', 'css'].includes(lang);
      if (activeCategory === 'security') {
        return lowerName.includes('ctf') || lowerName.includes('osint') || lowerName.includes('sec') || lowerDesc.includes('osint') || lowerDesc.includes('security');
      }
      return true;
    });

    if (countBadge) {
      countBadge.textContent = `${filtered.length} repos`;
    }

    container.innerHTML = '';
    if (filtered.length === 0) {
      container.innerHTML = `
        <div class="repo-cell" style="grid-column: 1 / -1; text-align: center; padding: 48px 24px;">
          <span class="font-mono" style="font-size:0.8rem; color: var(--ink-muted);">No matching repositories found.</span>
        </div>
      `;
      if (toggleBtn) toggleBtn.classList.add('hidden');
      return;
    }

    const limit = showAll || query ? filtered.length : 12;
    filtered.slice(0, limit).forEach((repo) => {
      const cell = document.createElement('a');
      cell.href = repo.url;
      cell.target = '_blank';
      cell.rel = 'noopener noreferrer';
      cell.className = 'repo-cell';

      const starLabel = repo.stars ? `★ ${repo.stars}` : 'GitHub ↗';
      cell.innerHTML = `
        <div>
          <div style="display:flex; align-items:center; justify-content:space-between; gap:8px;">
            <span class="font-mono" style="font-size:0.7rem; color: var(--ink-muted);">${repo.language || 'Code'}</span>
            <span class="font-mono" style="font-size:0.7rem; color: var(--ink-subtle);">↗</span>
          </div>
          <h4 class="repo-cell-title">${repo.name}</h4>
          <p class="repo-cell-desc">${repo.description || 'Public experiment & software development repository.'}</p>
        </div>
        <div class="repo-cell-foot">
          <span>FARILtau72</span>
          <span>${starLabel}</span>
        </div>
      `;
      container.appendChild(cell);
    });

    if (toggleBtn) {
      if (filtered.length > 12 && !query) {
        toggleBtn.classList.remove('hidden');
        toggleBtn.textContent = showAll ? 'Show less' : `Show all ${filtered.length} repositories`;
      } else {
        toggleBtn.classList.add('hidden');
      }
    }
  }

  if (searchInput) {
    searchInput.addEventListener('input', renderRepos);
  }

  filterPills.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterPills.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      activeCategory = btn.getAttribute('data-filter') || 'all';
      showAll = false;
      renderRepos();
    });
  });

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      showAll = !showAll;
      renderRepos();
    });
  }

  renderRepos();
}
