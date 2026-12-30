/**
 * Real GitHub Repository Metrics (computed directly from ./data/repos.json)
 * No random/fabricated contribution squares.
 */
async function initDeveloperActivityMatrix() {
  const container = document.getElementById('github-metrics-body');
  const tabs = document.querySelectorAll('[data-metric-tab]');
  const totalEl = document.getElementById('metric-total-repos');
  const starsEl = document.getElementById('metric-total-stars');
  const updatedEl = document.getElementById('metric-updated-2026');
  const footerSummary = document.getElementById('metric-footer-summary');

  if (!container) return;

  let repos = [];
  try {
    const res = await fetch('./data/repos.json');
    if (res.ok) repos = await res.json();
  } catch (err) {
    console.warn('Could not load repos.json for metrics:', err);
  }

  if (!Array.isArray(repos) || !repos.length) return;

  const total = repos.length;
  const totalStars = repos.reduce((sum, r) => sum + (r.stars || 0), 0);
  const langCounts = {};
  const yearCounts = {};

  repos.forEach((r) => {
    const lang = r.language || 'Other / Docs';
    langCounts[lang] = (langCounts[lang] || 0) + 1;
    const yr = (r.updated_at || r.created_at || '').slice(0, 4);
    if (yr) yearCounts[yr] = (yearCounts[yr] || 0) + 1;
  });

  if (totalEl) totalEl.textContent = String(total);
  if (starsEl) starsEl.textContent = String(totalStars);
  if (updatedEl) updatedEl.textContent = String(yearCounts['2026'] || 0);

  const langEntries = Object.entries(langCounts).sort((a, b) => b[1] - a[1]);
  const yearEntries = Object.entries(yearCounts).sort((a, b) => a[0].localeCompare(b[0]));
  const topStarred = [...repos]
    .sort((a, b) => (b.stars || 0) - (a.stars || 0))
    .slice(0, 5);

  function renderBars(rows, maxVal) {
    container.innerHTML = '';
    const list = document.createElement('div');
    list.className = 'repo-bar-list';

    rows.forEach(([label, value, meta]) => {
      const pct = maxVal > 0 ? Math.max(4, Math.round((value / maxVal) * 100)) : 4;
      const item = document.createElement('div');
      item.className = 'repo-bar-item';
      item.innerHTML = `
        <div class="repo-bar-head">
          <span>${label}</span>
          <span>${meta || value}</span>
        </div>
        <div class="repo-bar-track">
          <div class="repo-bar-fill" style="width:${pct}%"></div>
        </div>
      `;
      list.appendChild(item);
    });

    container.appendChild(list);
  }

  function showTab(mode) {
    tabs.forEach((t) => t.classList.toggle('active', t.getAttribute('data-metric-tab') === mode));

    if (mode === 'languages') {
      const max = langEntries[0] ? langEntries[0][1] : 1;
      renderBars(
        langEntries.map(([name, count]) => [
          name,
          count,
          `${count} repos (${Math.round((count / total) * 100)}%)`
        ]),
        max
      );
      if (footerSummary) footerSummary.textContent = `Source: data/repos.json · ${langEntries.length} language buckets`;
    } else if (mode === 'years') {
      const max = Math.max(...yearEntries.map((e) => e[1]), 1);
      renderBars(
        yearEntries.map(([yr, count]) => [yr, count, `${count} repositories updated`]),
        max
      );
      if (footerSummary) footerSummary.textContent = 'Source: GitHub updated_at timestamps';
    } else if (mode === 'starred') {
      const max = Math.max(...topStarred.map((r) => r.stars || 0), 1);
      renderBars(
        topStarred.map((r) => [
          r.name,
          r.stars || 0,
          `${r.stars || 0} ★ · ${r.language || 'Code'}`
        ]),
        max
      );
      if (footerSummary) footerSummary.textContent = `Top 5 repositories out of ${total} public repos`;
    }
  }

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      showTab(tab.getAttribute('data-metric-tab') || 'languages');
    });
  });

  showTab('languages');
}
