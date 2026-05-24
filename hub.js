// ─── HUB PAGE ────────────────────────────────────────────────
function init() {
  const now = new Date();
  document.getElementById('today-date').textContent =
    now.toLocaleDateString('en-US', { weekday:'long', year:'numeric', month:'long', day:'numeric' });

  loadProfile();          // from shared.js
  initSidebar('hub');     // from shared.js

  // Personalised greeting
  const hour  = now.getHours();
  const greet = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const p     = JSON.parse(localStorage.getItem('scc_profile') || '{}');
  const first = p.name?.trim().split(/\s+/)[0] || null;
  document.getElementById('greeting').textContent = first ? `${greet}, ${first} 👋` : `${greet} 👋`;

  renderHub();
}

// ─── LIVE STATS PER FEATURE ───────────────────────────────────
function getFeatureStats(id) {
  if (id === 'accounts') {
    const a = JSON.parse(localStorage.getItem('scc_v1') || '[]');
    return [
      `${a.length} total accounts`,
      `T1: ${a.filter(x => x.tier == 1).length}  ·  T2: ${a.filter(x => x.tier == 2).length}  ·  T3: ${a.filter(x => x.tier == 3).length}`,
      `${a.filter(x => x.status === 'Active').length} active`,
    ];
  }
  if (id === 'disco') {
    const s    = JSON.parse(localStorage.getItem('scc_discovery') || '[]');
    const week = s.filter(x => (Date.now() - new Date(x.updatedAt)) < 7 * 864e5).length;
    return [
      `${s.length} session${s.length !== 1 ? 's' : ''}`,
      `${week} updated this week`,
      `${s.filter(x => x.status === 'completed').length} completed`,
    ];
  }
  return [];
}

// ─── RENDER HUB ───────────────────────────────────────────────
function renderHub() {
  const activeIds       = getActiveFeatureIds();    // from shared.js
  const activeFeatures  = ALL_FEATURES.filter(f => activeIds.includes(f.id));
  const libraryFeatures = ALL_FEATURES.filter(f => !activeIds.includes(f.id));

  // ── Active feature cards ──
  document.getElementById('active-features').innerHTML =
    activeFeatures.map(f => {
      const stats = getFeatureStats(f.id);
      return `
        <div class="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col gap-3 shadow-sm hover:shadow-md transition-all group">
          <div class="flex items-start justify-between">
            <div class="w-12 h-12 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-2xl">${f.icon}</div>
            ${activeFeatures.length > 1
              ? `<button onclick="deactivateFeature('${f.id}')" title="Remove from hub"
                   class="opacity-0 group-hover:opacity-100 text-slate-300 hover:text-red-400 text-xs px-1.5 py-0.5 rounded hover:bg-red-50 transition-all">✕</button>`
              : ''}
          </div>
          <div>
            <h3 class="text-slate-900 font-semibold text-sm">${f.name}</h3>
            <p class="text-slate-400 text-xs mt-0.5 leading-relaxed">${f.description}</p>
          </div>
          ${stats.length ? `
          <div class="pt-2 border-t border-slate-100 space-y-0.5">
            ${stats.map(s => `<p class="text-slate-500 text-xs">${s}</p>`).join('')}
          </div>` : ''}
          ${f.url ? `<a href="${f.url}" class="mt-auto text-blue-600 hover:text-blue-800 text-xs font-semibold hover:underline">Open ${f.name} →</a>` : ''}
        </div>`;
    }).join('') + `
    <button onclick="scrollToLibrary()"
      class="bg-slate-50 border-2 border-dashed border-slate-200 rounded-2xl p-5 flex flex-col items-center justify-center gap-2.5 hover:border-blue-300 hover:bg-blue-50/50 transition-all cursor-pointer group"
      style="min-height: 180px;">
      <div class="w-12 h-12 rounded-xl bg-slate-100 group-hover:bg-blue-100 flex items-center justify-center text-xl transition-all">+</div>
      <p class="text-slate-400 group-hover:text-blue-500 text-sm font-medium transition-all">Add Feature</p>
    </button>`;

  // ── Library ──
  const libEl = document.getElementById('library-features');
  if (!libraryFeatures.length) {
    libEl.innerHTML = `<p class="text-slate-400 text-sm">All available features are active. More coming soon.</p>`;
    return;
  }
  libEl.innerHTML = libraryFeatures.map(f => `
    <div class="bg-white border border-slate-200 rounded-xl px-4 py-3 flex items-center gap-4 shadow-sm">
      <div class="w-10 h-10 rounded-lg bg-slate-50 flex items-center justify-center text-xl flex-shrink-0">${f.icon}</div>
      <div class="flex-1 min-w-0">
        <div class="flex items-center gap-2">
          <p class="text-slate-800 font-medium text-sm">${f.name}</p>
          ${f.comingSoon ? '<span class="text-xs bg-slate-100 text-slate-400 px-1.5 py-0.5 rounded font-medium">Coming soon</span>' : ''}
        </div>
        <p class="text-slate-400 text-xs mt-0.5">${f.description}</p>
      </div>
      <button
        ${f.comingSoon ? 'disabled' : `onclick="activateFeature('${f.id}')"`}
        class="text-xs px-3 py-1.5 rounded-lg font-medium flex-shrink-0 transition-all ${
          f.comingSoon
            ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
            : 'bg-blue-600 hover:bg-blue-500 text-white shadow-sm'
        }">
        ${f.comingSoon ? 'Soon' : '+ Add'}
      </button>
    </div>`).join('');
}

// ─── FEATURE TOGGLE ───────────────────────────────────────────
function activateFeature(id) {
  const ids = getActiveFeatureIds();
  if (!ids.includes(id)) { ids.push(id); setActiveFeatureIds(ids); }
  renderHub();
  initSidebar('hub');
}

function deactivateFeature(id) {
  setActiveFeatureIds(getActiveFeatureIds().filter(i => i !== id));
  renderHub();
  initSidebar('hub');
}

function scrollToLibrary() {
  document.getElementById('library-section')?.scrollIntoView({ behavior: 'smooth' });
}

// ─── KEYBOARD ────────────────────────────────────────────────
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeProfile();
});

// ─── START ───────────────────────────────────────────────────
init();
