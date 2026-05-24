// ─── CONSTANTS ───────────────────────────────────────────────
const PLAYS = [
  { n: 'New Logo',                 c: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
  { n: 'Expansion',                c: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  { n: 'Win-Back',                 c: 'bg-orange-50 text-orange-700 border-orange-200' },
  { n: 'Competitive Displacement', c: 'bg-red-50 text-red-700 border-red-200' },
  { n: 'Multi-Thread',             c: 'bg-purple-50 text-purple-700 border-purple-200' },
  { n: 'Executive Alignment',      c: 'bg-blue-50 text-blue-700 border-blue-200' },
  { n: 'Tech Stack Replacement',   c: 'bg-cyan-50 text-cyan-700 border-cyan-200' },
  { n: 'Upsell/Cross-sell',        c: 'bg-teal-50 text-teal-700 border-teal-200' },
];
const PLAY_MAP = Object.fromEntries(PLAYS.map(p => [p.n, p.c]));

const STATUS_CLS = {
  'No Contact': 's-none',
  'Researching': 's-research',
  'In Progress': 's-prog',
  'Active':      's-active',
  'Nurture':     's-nurture',
  'Dropped':     's-dropped',
};

// SAMPLE is defined in shared.js and seeded to scc_v1 on first load of any page.

// ─── STATE ───────────────────────────────────────────────────
let accounts = [], filtered = [], page = 1, pgSize = 25, sortF = '', sortD = 1, activeTab = 'all';

// ─── INIT ────────────────────────────────────────────────────
function init() {
  const saved = localStorage.getItem('scc_v1');
  // scc_v1 is always seeded by shared.js before this runs
  accounts = JSON.parse(saved || '[]');
  loadProfile();
  initSidebar('accounts');
  const now = new Date();
  document.getElementById('today-date').textContent =
    now.toLocaleDateString('en-US', { weekday:'long', year:'numeric', month:'long', day:'numeric' });
  document.getElementById('play-checks').innerHTML = PLAYS.map(p => `
    <label class="flex items-center gap-1.5 cursor-pointer">
      <input type="checkbox" name="salesPlay" value="${p.n}">
      <span class="play-chip ${p.c}">${p.n}</span>
    </label>`).join('');
  doFilter();
  updateStats();
}

function save() { localStorage.setItem('scc_v1', JSON.stringify(accounts)); }

function updateStats() {
  document.getElementById('st1').textContent = accounts.filter(a => a.tier == 1).length;
  document.getElementById('st2').textContent = accounts.filter(a => a.tier == 2).length;
  document.getElementById('st3').textContent = accounts.filter(a => a.tier == 3).length;
  document.getElementById('st-total').textContent = accounts.length;
}

// ─── FILTERS ─────────────────────────────────────────────────
function doFilter() {
  const q  = document.getElementById('q').value.toLowerCase();
  const ft = document.getElementById('f-tier').value;
  const fs = document.getElementById('f-status').value;
  const fp = document.getElementById('f-play').value;
  const fn = document.getElementById('f-noreach').checked;

  filtered = accounts.filter(a => {
    if (activeTab !== 'all' && a.tier != activeTab) return false;
    if (q && !a.company.toLowerCase().includes(q) &&
            !a.industry?.toLowerCase().includes(q) &&
            !a.notes?.toLowerCase().includes(q)) return false;
    if (ft && a.tier != ft) return false;
    if (fs && a.status !== fs) return false;
    if (fp && !(a.salesPlays || []).includes(fp)) return false;
    if (fn && a.status !== 'No Contact') return false;
    return true;
  });

  if (sortF) filtered.sort((a, b) => {
    let av = a[sortF] || '', bv = b[sortF] || '';
    return typeof av === 'number'
      ? (av - bv) * sortD
      : av.toString().localeCompare(bv.toString()) * sortD;
  });

  page = 1;
  document.getElementById('res-count').textContent =
    `${filtered.length} account${filtered.length !== 1 ? 's' : ''}`;
  renderTable();
  renderPg();
}

function sortBy(f) {
  sortD = sortF === f ? sortD * -1 : 1;
  sortF = f;
  document.querySelectorAll('.sort-arrow').forEach(el => { el.classList.remove('active'); el.textContent = '↕'; });
  const el = document.getElementById(`sa-${f}`);
  if (el) { el.classList.add('active'); el.textContent = sortD === 1 ? '↑' : '↓'; }
  doFilter();
}

function setTab(t) {
  activeTab = t;
  document.querySelectorAll('.tier-tab').forEach(b => {
    b.classList.remove('bg-blue-600', 'text-white', 'shadow-sm');
    b.classList.add('text-slate-500', 'hover:text-slate-800', 'hover:bg-slate-100');
  });
  const btn = document.getElementById(`tab-${t}`);
  btn.classList.add('bg-blue-600', 'text-white', 'shadow-sm');
  btn.classList.remove('text-slate-500', 'hover:text-slate-800', 'hover:bg-slate-100');
  doFilter();
}

// ─── TABLE ────────────────────────────────────────────────────
function fmtDate(s) {
  if (!s) return '';
  return new Date(s + 'T00:00:00').toLocaleDateString('en-US', { month:'short', day:'numeric', year:'numeric' });
}

function renderTable() {
  const tbody = document.getElementById('tbody');
  const start = (page - 1) * pgSize;
  const slice = filtered.slice(start, start + pgSize);
  const today = new Date().toISOString().split('T')[0];

  if (!slice.length) {
    tbody.innerHTML = `<tr><td colspan="9" class="px-4 py-12 text-center text-slate-400">
      No accounts found. <button onclick="openAdd()" class="text-blue-500 hover:underline">Add one</button>
    </td></tr>`;
    return;
  }

  tbody.innerHTML = slice.map(a => {
    const plH = (a.salesPlays || [])
      .map(p => `<span class="play-chip ${PLAY_MAP[p] || 'bg-slate-100 text-slate-500 border-slate-200'}">${p}</span>`)
      .join('');
    const tk = (a.techStack || []).slice(0, 3)
      .map(t => `<span class="tech-chip">${t}</span>`).join('')
      + ((a.techStack?.length || 0) > 3 ? `<span class="tech-chip text-slate-400">+${a.techStack.length - 3}</span>` : '');
    const ov  = a.nextActionDate && a.nextActionDate < today && a.status !== 'Dropped';
    const nxt = a.nextAction
      ? `<span class="${ov ? 'text-red-500' : 'text-slate-700'} text-xs" title="${a.nextAction}">
           ${ov ? '⚠ ' : ''}${a.nextAction.length > 32 ? a.nextAction.slice(0, 32) + '…' : a.nextAction}
         </span>`
      : '<span class="text-slate-300 text-xs">—</span>';

    return `<tr class="account-row border-b border-slate-100 cursor-pointer" onclick="openDrawer('${a.id}')">
      <td class="px-4 py-3" onclick="event.stopPropagation()">
        <input type="checkbox" value="${a.id}" class="row-cb" onchange="updateBulkBar()">
      </td>
      <td class="px-4 py-3">
        <div class="flex items-center gap-2">
          <div class="w-7 h-7 rounded-lg bg-blue-50 flex items-center justify-center text-xs font-bold text-blue-600 flex-shrink-0">
            ${a.company.charAt(0).toUpperCase()}
          </div>
          <div>
            <div class="text-slate-800 font-medium text-sm">${a.company}</div>
            ${a.industry ? `<div class="text-slate-400 text-xs">${a.industry}</div>` : ''}
          </div>
        </div>
      </td>
      <td class="px-4 py-3"><span class="inline-flex px-2 py-0.5 rounded text-xs font-semibold tier-${a.tier}">T${a.tier}</span></td>
      <td class="px-4 py-3"><div class="flex flex-wrap gap-1">${plH || '<span class="text-slate-300 text-xs">—</span>'}</div></td>
      <td class="px-4 py-3"><div class="flex flex-wrap gap-1">${tk  || '<span class="text-slate-300 text-xs">—</span>'}</div></td>
      <td class="px-4 py-3"><span class="inline-flex px-2 py-0.5 rounded text-xs ${STATUS_CLS[a.status] || 's-none'}">${a.status}</span></td>
      <td class="px-4 py-3 text-slate-500 text-xs">${a.lastContact ? fmtDate(a.lastContact) : '<span class="text-slate-300">—</span>'}</td>
      <td class="px-4 py-3">${nxt}</td>
      <td class="px-4 py-3" onclick="event.stopPropagation()">
        <div class="flex gap-1">
          <button onclick="openEdit('${a.id}')" class="text-slate-400 hover:text-blue-600 text-xs px-2 py-1 rounded hover:bg-blue-50 transition-all">Edit</button>
          ${a.salesforceId ? `<a href="https://your-instance.salesforce.com/${a.salesforceId}" target="_blank" class="text-slate-400 hover:text-sky-600 text-xs px-2 py-1 rounded hover:bg-sky-50 transition-all">SF</a>` : ''}
          <button onclick="delAcc('${a.id}')" class="text-slate-300 hover:text-red-500 text-xs px-2 py-1 rounded hover:bg-red-50 transition-all">✕</button>
        </div>
      </td>
    </tr>`;
  }).join('');
}

function renderPg() {
  const total = filtered.length, tp = Math.ceil(total / pgSize);
  const s = (page - 1) * pgSize + 1, e = Math.min(page * pgSize, total);
  document.getElementById('pg-info').textContent = total ? `${s}–${e} of ${total} accounts` : '0 accounts';
  const ctrl = document.getElementById('pg-ctrl');
  if (tp <= 1) { ctrl.innerHTML = ''; return; }

  const btn = (n, lbl, dis) =>
    `<button onclick="goPage(${n})" ${dis ? 'disabled' : ''}
      class="px-3 py-1 rounded text-xs ${n === page ? 'bg-blue-600 text-white' : 'text-slate-500 hover:bg-slate-200 hover:text-slate-800'} ${dis ? 'opacity-30' : ''} transition-all">
      ${lbl}
    </button>`;

  let h = btn(page - 1, '←', page === 1);
  for (let i = 1; i <= tp; i++) {
    if (i === 1 || i === tp || (i >= page - 1 && i <= page + 1)) h += btn(i, i, false);
    else if (i === page - 2 || i === page + 2) h += `<span class="text-slate-300 px-1 text-xs">…</span>`;
  }
  h += btn(page + 1, '→', page === tp);
  ctrl.innerHTML = h;
}

function goPage(p) {
  const tp = Math.ceil(filtered.length / pgSize);
  if (p < 1 || p > tp) return;
  page = p; renderTable(); renderPg();
}

// ─── SELECTION & BULK DELETE ──────────────────────────────────
function selAll() {
  const v = document.getElementById('sel-all').checked;
  document.querySelectorAll('.row-cb').forEach(c => c.checked = v);
  updateBulkBar();
}

function updateBulkBar() {
  const checked = document.querySelectorAll('.row-cb:checked');
  const bar     = document.getElementById('bulk-bar');
  const cnt     = document.getElementById('sel-count');
  const plural  = document.getElementById('sel-plural');
  if (checked.length > 0) {
    cnt.textContent    = checked.length;
    plural.textContent = checked.length === 1 ? '' : 's';
    bar.classList.remove('hidden');
  } else {
    bar.classList.add('hidden');
    document.getElementById('sel-all').checked = false;
  }
}

function clearSelection() {
  document.querySelectorAll('.row-cb').forEach(c => c.checked = false);
  document.getElementById('sel-all').checked = false;
  updateBulkBar();
}

function delSelected() {
  const ids = Array.from(document.querySelectorAll('.row-cb:checked')).map(c => c.value);
  if (!ids.length) return;
  if (!confirm(`Delete ${ids.length} account${ids.length > 1 ? 's' : ''}? This cannot be undone.`)) return;
  accounts = accounts.filter(a => !ids.includes(a.id));
  save(); doFilter(); updateStats();
  document.getElementById('sel-all').checked = false;
  updateBulkBar();
}

// ─── ADD / EDIT MODAL ────────────────────────────────────────
function openAdd() {
  document.getElementById('modal-title').textContent = 'Add Account';
  document.getElementById('acc-form').reset();
  document.getElementById('modal').classList.replace('hidden', 'flex');
}

function openEdit(id) {
  const a = accounts.find(x => x.id === id); if (!a) return;
  document.getElementById('modal-title').textContent = 'Edit Account';
  const f = document.getElementById('acc-form');
  f.id.value            = a.id;
  f.company.value       = a.company || '';
  f.industry.value      = a.industry || '';
  f.tier.value          = a.tier || '';
  f.status.value        = a.status || 'No Contact';
  f.revenue.value       = a.revenue || '';
  f.techStack.value     = (a.techStack || []).join(', ');
  f.lastContact.value   = a.lastContact || '';
  f.nextAction.value    = a.nextAction || '';
  f.nextActionDate.value = a.nextActionDate || '';
  f.website.value       = a.website || '';
  f.linkedin.value      = a.linkedin || '';
  f.salesforceId.value  = a.salesforceId || '';
  f.notes.value         = a.notes || '';
  document.querySelectorAll('input[name="salesPlay"]')
    .forEach(cb => cb.checked = (a.salesPlays || []).includes(cb.value));
  document.getElementById('modal').classList.replace('hidden', 'flex');
}

function closeModal() { document.getElementById('modal').classList.replace('flex', 'hidden'); }

function saveAcc(e) {
  e.preventDefault();
  const f  = document.getElementById('acc-form');
  const id = f.id.value;
  const a  = {
    id:             id || Date.now().toString(),
    company:        f.company.value.trim(),
    industry:       f.industry.value.trim(),
    tier:           parseInt(f.tier.value),
    status:         f.status.value,
    revenue:        f.revenue.value.trim(),
    salesPlays:     Array.from(document.querySelectorAll('input[name="salesPlay"]:checked')).map(c => c.value),
    techStack:      f.techStack.value.split(',').map(t => t.trim()).filter(Boolean),
    lastContact:    f.lastContact.value,
    nextAction:     f.nextAction.value.trim(),
    nextActionDate: f.nextActionDate.value,
    website:        f.website.value.trim(),
    linkedin:       f.linkedin.value.trim(),
    salesforceId:   f.salesforceId.value.trim(),
    notes:          f.notes.value.trim(),
  };
  if (id) { const i = accounts.findIndex(x => x.id === id); accounts[i] = a; }
  else accounts.push(a);
  save(); closeModal(); doFilter(); updateStats();
}

function delAcc(id) {
  if (!confirm('Remove this account?')) return;
  accounts = accounts.filter(a => a.id !== id);
  save(); doFilter(); updateStats();
}

// ─── DETAIL DRAWER ───────────────────────────────────────────
function openDrawer(id) {
  const a = accounts.find(x => x.id === id); if (!a) return;
  document.getElementById('drw-title').textContent = a.company;

  const plH = (a.salesPlays || [])
    .map(p => `<span class="play-chip ${PLAY_MAP[p] || 'bg-slate-100 text-slate-500 border-slate-200'}">${p}</span>`)
    .join(' ');
  const tkH = (a.techStack || []).map(t => `<span class="tech-chip">${t}</span>`).join(' ');
  const today = new Date().toISOString().split('T')[0];
  const ov    = a.nextActionDate && a.nextActionDate < today && a.status !== 'Dropped';
  const gNewsUrl = `https://news.google.com/search?q=${encodeURIComponent(a.company)}`;

  document.getElementById('drw-body').innerHTML = `
    <div class="space-y-4">
      <div class="flex flex-wrap gap-2">
        <span class="px-2.5 py-1 rounded text-xs font-semibold tier-${a.tier}">Tier ${a.tier}</span>
        <span class="px-2.5 py-1 rounded text-xs ${STATUS_CLS[a.status] || 's-none'}">${a.status}</span>
        ${a.revenue ? `<span class="px-2.5 py-1 rounded text-xs bg-emerald-50 text-emerald-700 border border-emerald-200">${a.revenue}</span>` : ''}
      </div>
      ${a.industry ? `<div><p class="text-slate-400 text-xs">Industry</p><p class="text-slate-700 text-sm">${a.industry}</p></div>` : ''}
      ${plH ? `<div><p class="text-slate-400 text-xs mb-1.5">Sales Plays</p><div class="flex flex-wrap gap-1">${plH}</div></div>` : ''}
      ${tkH ? `<div><p class="text-slate-400 text-xs mb-1.5">Tech Stack</p><div class="flex flex-wrap gap-1">${tkH}</div></div>` : ''}
      <div class="grid grid-cols-2 gap-3">
        <div class="bg-slate-50 border border-slate-100 rounded-lg p-3">
          <p class="text-slate-400 text-xs">Last Contact</p>
          <p class="text-slate-700 text-sm mt-0.5">${a.lastContact ? fmtDate(a.lastContact) : '—'}</p>
        </div>
        <div class="bg-slate-50 border border-slate-100 rounded-lg p-3">
          <p class="text-slate-400 text-xs">Next Action Date</p>
          <p class="${ov ? 'text-red-500' : 'text-slate-700'} text-sm mt-0.5">${a.nextActionDate ? fmtDate(a.nextActionDate) : '—'}${ov ? ' ⚠' : ''}</p>
        </div>
      </div>
      ${a.nextAction ? `<div class="bg-blue-50 border border-blue-100 rounded-lg p-3"><p class="text-blue-500 text-xs">Next Action</p><p class="text-slate-700 text-sm mt-0.5">${a.nextAction}</p></div>` : ''}
      ${a.notes ? `<div><p class="text-slate-400 text-xs mb-1">Notes</p><p class="text-slate-600 text-sm leading-relaxed">${a.notes}</p></div>` : ''}
      <div class="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
        ${a.website     ? `<a href="${a.website}"  target="_blank" class="text-xs text-slate-500 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-lg transition-all">🌐 Website</a>` : ''}
        ${a.linkedin    ? `<a href="${a.linkedin}" target="_blank" class="text-xs text-slate-500 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-lg transition-all">💼 LinkedIn</a>` : ''}
        ${a.salesforceId ? `<a href="https://your-instance.salesforce.com/${a.salesforceId}" target="_blank" class="text-xs text-slate-500 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-lg transition-all">☁ Salesforce</a>` : ''}
      </div>
      <button onclick="openEdit('${a.id}'); closeDrawer();"
        class="w-full bg-blue-600 hover:bg-blue-500 text-white text-sm py-2 rounded-lg font-medium transition-all shadow-sm">
        Edit Account
      </button>

      <!-- Latest News -->
      <div class="pt-2 border-t border-slate-100">
        <div class="flex items-center justify-between mb-3">
          <div class="flex items-center gap-1.5">
            <span class="text-sm">📰</span>
            <p class="text-slate-700 text-xs font-semibold">Latest News</p>
          </div>
          <a href="${gNewsUrl}" target="_blank" class="text-blue-500 hover:text-blue-700 text-xs hover:underline">Google News →</a>
        </div>
        <div id="news-container" class="space-y-2">
          <div class="flex items-center justify-center py-6 gap-2">
            <svg class="animate-spin w-4 h-4 text-blue-400" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"></path>
            </svg>
            <span class="text-slate-400 text-xs">Fetching news…</span>
          </div>
        </div>
        <p class="text-slate-300 text-xs mt-2 text-right">via Hacker News</p>
      </div>
    </div>`;

  document.getElementById('drawer').classList.remove('hidden');
  fetchNews(a.company);
}

function closeDrawer() { document.getElementById('drawer').classList.add('hidden'); }

// ─── NEWS FETCH ───────────────────────────────────────────────
async function fetchNews(company) {
  const container = document.getElementById('news-container');
  if (!container) return;
  try {
    const q = encodeURIComponent(company);
    const startOfYear = Math.floor(new Date(`${new Date().getFullYear()}-01-01`).getTime() / 1000);
    const res  = await fetch(`https://hn.algolia.com/api/v1/search_by_date?query=${q}&tags=story&hitsPerPage=10&numericFilters=created_at_i>${startOfYear}`);
    const data = await res.json();
    const hits = (data.hits || []).filter(h => h.title);

    if (!hits.length) {
      container.innerHTML = `<div class="text-center py-4">
        <p class="text-slate-400 text-xs">No recent mentions found on Hacker News.</p>
        <p class="text-slate-300 text-xs mt-1">Try <a href="https://news.google.com/search?q=${q}" target="_blank" class="text-blue-400 hover:underline">Google News</a> for more coverage.</p>
      </div>`;
      return;
    }

    container.innerHTML = hits.map(h => {
      const ago    = timeAgo(new Date(h.created_at));
      const link   = h.url || `https://news.ycombinator.com/item?id=${h.objectID}`;
      const domain = h.url ? new URL(h.url).hostname.replace('www.', '') : 'news.ycombinator.com';
      return `<a href="${link}" target="_blank"
        class="block p-3 rounded-lg border border-slate-100 hover:border-blue-200 hover:bg-blue-50/40 transition-all group">
        <p class="text-slate-700 text-xs font-medium leading-snug group-hover:text-blue-600 line-clamp-2">${h.title}</p>
        <div class="flex items-center gap-2 mt-1.5 flex-wrap">
          <span class="text-slate-400 text-xs">${domain}</span>
          <span class="text-slate-200 text-xs">·</span>
          <span class="text-slate-400 text-xs">${ago}</span>
          <span class="text-slate-200 text-xs">·</span>
          <span class="text-slate-400 text-xs">▲ ${h.points || 0}</span>
          <span class="text-slate-200 text-xs">·</span>
          <span class="text-slate-400 text-xs">💬 ${h.num_comments || 0}</span>
        </div>
      </a>`;
    }).join('');
  } catch (e) {
    container.innerHTML = `<p class="text-slate-400 text-xs text-center py-3">Could not load news. Check your connection.</p>`;
  }
}

function timeAgo(date) {
  const s  = Math.floor((Date.now() - date) / 1000);
  if (s < 60)   return 'just now';
  const m = Math.floor(s / 60);    if (m < 60)  return `${m}m ago`;
  const h = Math.floor(m / 60);    if (h < 24)  return `${h}h ago`;
  const d = Math.floor(h / 24);    if (d < 30)  return `${d}d ago`;
  const mo = Math.floor(d / 30);   return `${mo}mo ago`;
}

// ─── IMPORT / EXPORT ─────────────────────────────────────────
function openImport()  { document.getElementById('imp-modal').classList.replace('hidden', 'flex'); }
function closeImport() { document.getElementById('imp-modal').classList.replace('flex', 'hidden'); }

function doImport(ev) {
  const file = ev.target.files[0]; if (!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    const lines   = e.target.result.split('\n').filter(l => l.trim());
    const headers = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''));
    const imported = [];
    for (let i = 1; i < lines.length; i++) {
      const vals = lines[i].split(',').map(v => v.trim().replace(/^"|"$/g, ''));
      const o = {};
      headers.forEach((h, idx) => o[h] = vals[idx] || '');
      imported.push({
        id:             Date.now().toString() + i,
        company:        o.company || 'Unknown',
        tier:           parseInt(o.tier) || 3,
        industry:       o.industry || '',
        salesPlays:     o.salesPlays  ? o.salesPlays.split(';').map(s => s.trim())  : [],
        techStack:      o.techStack   ? o.techStack.split(';').map(s => s.trim())   : [],
        status:         o.status || 'No Contact',
        lastContact:    o.lastContact || '',
        nextAction:     o.nextAction || '',
        nextActionDate: o.nextActionDate || '',
        revenue:        o.revenue || '',
        website:        o.website || '',
        linkedin:       o.linkedin || '',
        salesforceId:   o.salesforceId || '',
        notes:          o.notes || '',
      });
    }
    accounts.push(...imported);
    save(); doFilter(); updateStats(); closeImport();
    alert(`✅ Imported ${imported.length} accounts`);
  };
  reader.readAsText(file);
}

function exportCSV() {
  const H = ['company','tier','industry','salesPlays','techStack','status','lastContact',
             'nextAction','nextActionDate','revenue','website','linkedin','salesforceId','notes'];
  const rows = accounts.map(a =>
    H.map(h => { let v = a[h] || ''; if (Array.isArray(v)) v = v.join(';'); return `"${v}"`; }).join(',')
  );
  const blob = new Blob([[H.join(','), ...rows].join('\n')], { type: 'text/csv' });
  const u = URL.createObjectURL(blob), el = document.createElement('a');
  el.href = u; el.download = `accounts_${new Date().toISOString().split('T')[0]}.csv`; el.click();
}

function dlTemplate() {
  const h  = 'company,tier,industry,salesPlays,techStack,status,lastContact,nextAction,nextActionDate,revenue,website,linkedin,salesforceId,notes';
  const ex = '"Acme Corp",1,"Technology","New Logo;Expansion","Salesforce;AWS","No Contact","","Initial outreach","2026-06-01","$100K ARR","https://acme.com","","","Key prospect"';
  const blob = new Blob([[h, ex].join('\n')], { type: 'text/csv' });
  const u = URL.createObjectURL(blob), el = document.createElement('a');
  el.href = u; el.download = 'accounts_template.csv'; el.click();
}

// ─── KEYBOARD SHORTCUTS ──────────────────────────────────────
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { closeModal(); closeImport(); closeDrawer(); closeProfile(); clearSelection(); }
  if ((e.metaKey || e.ctrlKey) && e.key === 'n') { e.preventDefault(); openAdd(); }
});

// ─── START ───────────────────────────────────────────────────
init();
