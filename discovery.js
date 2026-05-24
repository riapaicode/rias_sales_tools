// ─── STATE ───────────────────────────────────────────────────
let sessions = [];       // all discovery sessions
let activeSession = null; // currently open session
let activeTab = 'prep';  // 'prep' | 'postcall'

// ─── PAGE CONSTANTS ───────────────────────────────────────────
window.PAGE_PREFIX = 'Disco Call';

const PLAY_COLORS = {
  'New Logo':                'bg-indigo-50 text-indigo-700 border-indigo-200',
  'Expansion':               'bg-emerald-50 text-emerald-700 border-emerald-200',
  'Win-Back':                'bg-orange-50 text-orange-700 border-orange-200',
  'Competitive Displacement':'bg-red-50 text-red-700 border-red-200',
  'Multi-Thread':            'bg-purple-50 text-purple-700 border-purple-200',
  'Executive Alignment':     'bg-blue-50 text-blue-700 border-blue-200',
  'Tech Stack Replacement':  'bg-cyan-50 text-cyan-700 border-cyan-200',
  'Upsell/Cross-sell':       'bg-teal-50 text-teal-700 border-teal-200',
};

const DISC_STATUS_CLS = {
  'No Contact': 'bg-slate-100 text-slate-600',
  'Researching':'bg-violet-50 text-violet-700 border border-violet-200',
  'In Progress':'bg-blue-50 text-blue-700 border border-blue-200',
  'Active':     'bg-emerald-50 text-emerald-700 border border-emerald-200',
  'Nurture':    'bg-amber-50 text-amber-700 border border-amber-200',
  'Dropped':    'bg-red-50 text-red-700 border border-red-200',
};

// ─── INIT ────────────────────────────────────────────────────
function init() {
  const saved = localStorage.getItem('scc_discovery');
  sessions = saved ? JSON.parse(saved) : [];

  const now = new Date();
  document.getElementById('today-date').textContent =
    now.toLocaleDateString('en-US', { weekday:'long', year:'numeric', month:'long', day:'numeric' });

  loadProfile();
  initSidebar('disco');
  renderSessionList();

  // Deep-link: if URL has ?id=xxx open that session
  const params = new URLSearchParams(window.location.search);
  const deepId = params.get('id');
  if (deepId) {
    const s = sessions.find(s => s.id === deepId);
    if (s) openSession(s.id);
  } else if (sessions.length > 0) {
    openSession(sessions[0].id);
  } else {
    showEmptyState();
  }
}

function saveAll() { localStorage.setItem('scc_discovery', JSON.stringify(sessions)); }

// ─── ACCOUNT LOOKUP ──────────────────────────────────────────
function getAccount(id) {
  const accounts = JSON.parse(localStorage.getItem('scc_v1') || '[]');
  return accounts.find(a => a.id === id) || null;
}

// ─── SESSION LIST ─────────────────────────────────────────────
function renderSessionList() {
  const container = document.getElementById('session-list');
  const q = (document.getElementById('session-search')?.value || '').toLowerCase();
  const list = sessions.filter(s =>
    !q || s.companyName?.toLowerCase().includes(q) ||
    s.attendees?.some(a => a.name?.toLowerCase().includes(q))
  ).sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));

  if (!list.length) {
    container.innerHTML = `<div class="px-4 py-6 text-center text-slate-400 text-xs">
      No sessions yet.<br>Click <strong>+ New</strong> to create one.
    </div>`;
    return;
  }

  container.innerHTML = list.map(s => {
    const isActive = activeSession?.id === s.id;
    const badge = s.status === 'completed'
      ? '<span class="text-xs bg-emerald-50 text-emerald-700 border border-emerald-200 px-1.5 py-0.5 rounded">Done</span>'
      : '<span class="text-xs bg-blue-50 text-blue-700 border border-blue-200 px-1.5 py-0.5 rounded">Prep</span>';
    const people = (s.attendees || []).map(a => a.name).filter(Boolean).join(', ') || 'No attendees';
    const date = s.callDate ? new Date(s.callDate).toLocaleDateString('en-US', { month:'short', day:'numeric' }) : 'No date';
    return `
      <div onclick="openSession('${s.id}')"
        class="session-item px-4 py-3 cursor-pointer border-b border-slate-100 hover:bg-blue-50/50 transition-all ${isActive ? 'bg-blue-50 border-l-2 border-l-blue-500' : ''}">
        <div class="flex items-start justify-between gap-2">
          <div class="min-w-0">
            <p class="text-slate-800 font-medium text-sm truncate">${s.companyName || 'Unnamed Session'}</p>
            <p class="text-slate-400 text-xs truncate mt-0.5">${people}</p>
          </div>
          <div class="flex flex-col items-end gap-1 flex-shrink-0">${badge}<span class="text-slate-400 text-xs">${date}</span></div>
        </div>
      </div>`;
  }).join('');
}

// ─── NEW SESSION ──────────────────────────────────────────────
function newSession() {
  const s = {
    id: Date.now().toString(),
    companyName: '',
    accountId: '',
    callDate: '',
    status: 'prep',
    attendees: [{ name:'', title:'', linkedin:'' }],
    correspondences: '',
    salesPlays: [],
    products: '',
    generatedFramework: '',
    transcript: '',
    postCallNotes: '',
    generatedNextSteps: '',
    pushedToAccount: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  sessions.unshift(s);
  saveAll();
  openSession(s.id);
  renderSessionList();
  // Focus company name
  setTimeout(() => document.getElementById('field-company')?.focus(), 100);
}

// ─── OPEN SESSION ─────────────────────────────────────────────
function openSession(id) {
  activeSession = sessions.find(s => s.id === id);
  if (!activeSession) return;
  activeTab = 'prep';
  renderSessionList();
  renderEditor();
}

function showEmptyState() {
  document.getElementById('editor-area').innerHTML = `
    <div class="flex flex-col items-center justify-center h-full text-center py-24 text-slate-400">
      <div class="text-5xl mb-4">📋</div>
      <p class="font-medium text-slate-600 text-base mb-1">No session selected</p>
      <p class="text-sm mb-6">Create a new discovery call session to get started.</p>
      <button onclick="newSession()" class="bg-blue-600 hover:bg-blue-500 text-white text-sm px-5 py-2.5 rounded-lg font-medium transition-all shadow-sm">
        + New Session
      </button>
    </div>`;
}

// ─── RENDER EDITOR ────────────────────────────────────────────
function renderEditor() {
  if (!activeSession) { showEmptyState(); return; }
  const s = activeSession;
  const accounts = JSON.parse(localStorage.getItem('scc_v1') || '[]');
  const linkedAccount = s.accountId ? getAccount(s.accountId) : null;

  document.getElementById('editor-area').innerHTML = `

    <!-- ── Session Header ── -->
    <div class="flex items-center justify-between px-6 pt-5 pb-4 border-b border-slate-100">
      <div class="flex-1 min-w-0 mr-4">
        <input id="field-company" type="text" value="${esc(s.companyName)}" placeholder="Company name…"
          oninput="updateField('companyName', this.value)"
          class="text-slate-900 font-semibold text-xl bg-transparent border-none outline-none w-full placeholder-slate-300 focus:placeholder-slate-200">
        <p class="text-slate-400 text-xs mt-0.5">${s.callDate ? 'Call: ' + new Date(s.callDate+'T00:00:00').toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'}) : 'No date set'}</p>
      </div>
      <div class="flex items-center gap-2">
        ${s.status === 'completed'
          ? '<span class="text-xs bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-1 rounded-lg font-medium">✓ Completed</span>'
          : '<span class="text-xs bg-blue-50 text-blue-700 border border-blue-200 px-2 py-1 rounded-lg font-medium">Prep</span>'}
        <button onclick="deleteSession('${s.id}')" class="text-slate-300 hover:text-red-400 text-xs px-2 py-1 rounded hover:bg-red-50 transition-all">Delete</button>
      </div>
    </div>

    <!-- ── Tabs ── -->
    <div class="flex border-b border-slate-100 px-6">
      <button onclick="switchTab('prep')" id="tab-prep"
        class="px-4 py-2.5 text-sm font-medium border-b-2 transition-all ${activeTab==='prep' ? 'text-blue-600 border-blue-500' : 'text-slate-500 border-transparent hover:text-slate-800'}">
        📋 Pre-Call Prep
      </button>
      <button onclick="switchTab('postcall')" id="tab-postcall"
        class="px-4 py-2.5 text-sm font-medium border-b-2 transition-all ${activeTab==='postcall' ? 'text-blue-600 border-blue-500' : 'text-slate-500 border-transparent hover:text-slate-800'}">
        📝 Post-Call Notes
      </button>
    </div>

    <!-- ── Tab Content ── -->
    <div id="tab-content" class="p-6 space-y-6 overflow-y-auto" style="max-height: calc(100vh - 200px)">
      ${activeTab === 'prep' ? renderPrepTab(s, linkedAccount) : renderPostCallTab(s)}
    </div>`;
}

// ─── PRE-CALL PREP TAB ────────────────────────────────────────
function renderPrepTab(s, linkedAccount) {
  const playOptions = [
    'New Logo','Expansion','Win-Back','Competitive Displacement',
    'Multi-Thread','Executive Alignment','Tech Stack Replacement','Upsell/Cross-sell'
  ];
  const apiKey = localStorage.getItem('scc_api_key') || '';

  return `
    <!-- Row 1: Company link + Date -->
    <div class="grid grid-cols-2 gap-4">
      <div>
        <label class="block text-slate-600 text-xs font-medium mb-1.5">Linked Account</label>
        ${linkedAccount ? `
          <div class="flex items-center gap-2 bg-white border border-blue-300 rounded-lg px-3 py-2 shadow-sm">
            <span class="text-sm text-slate-800 font-medium flex-1 truncate">${esc(linkedAccount.company)}</span>
            <span class="text-xs px-1.5 py-0.5 rounded border font-medium tier-${linkedAccount.tier} flex-shrink-0">T${linkedAccount.tier}</span>
            <button onclick="linkAccount('')" class="text-slate-300 hover:text-red-400 text-xl leading-none flex-shrink-0 ml-0.5" title="Unlink account">×</button>
          </div>
        ` : `
          <div class="relative">
            <span class="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs pointer-events-none">🔍</span>
            <input id="account-search-input" type="text" placeholder="Search accounts…"
              oninput="filterAccountSearch(this.value)"
              onfocus="filterAccountSearch(this.value)"
              onblur="setTimeout(closeAccountSearch, 150)"
              autocomplete="off"
              class="w-full bg-white border border-slate-200 text-slate-700 text-sm rounded-lg pl-8 pr-3 py-2 focus:outline-none focus:border-blue-400 shadow-sm">
            <div id="account-search-results"
              class="hidden absolute z-50 top-full left-0 right-0 mt-1 bg-white border border-slate-200 rounded-xl shadow-lg overflow-y-auto"
              style="max-height:220px;"></div>
          </div>
        `}
      </div>
      <div>
        <label class="block text-slate-600 text-xs font-medium mb-1.5">Call Date</label>
        <input type="date" value="${s.callDate||''}" onchange="updateField('callDate', this.value)"
          class="w-full bg-white border border-slate-200 text-slate-800 text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-blue-400 shadow-sm">
      </div>
    </div>

    ${linkedAccount ? `
    <!-- Linked Account Context Card — full profile pulled from Account Strategy -->
    <div class="bg-blue-50 border border-blue-100 rounded-xl p-4 space-y-3">
      <div class="flex items-start justify-between gap-2">
        <div class="flex items-center gap-2 flex-wrap">
          <p class="text-blue-800 text-sm font-semibold">📎 ${esc(linkedAccount.company)}</p>
          <span class="text-xs px-2 py-0.5 rounded border font-medium tier-${linkedAccount.tier}">T${linkedAccount.tier}</span>
          ${linkedAccount.status ? `<span class="text-xs px-2.5 py-0.5 rounded-full font-medium ${DISC_STATUS_CLS[linkedAccount.status]||'bg-slate-100 text-slate-600'}">${esc(linkedAccount.status)}</span>` : ''}
        </div>
        <a href="index.html?highlight=${linkedAccount.id}" target="_blank" class="text-blue-500 hover:underline text-xs flex-shrink-0">View profile →</a>
      </div>
      <div class="grid grid-cols-3 gap-3 text-xs">
        ${linkedAccount.industry    ? `<div><p class="text-slate-400 mb-0.5">Industry</p><p class="text-slate-700 font-medium">${esc(linkedAccount.industry)}</p></div>` : ''}
        ${linkedAccount.revenue     ? `<div><p class="text-slate-400 mb-0.5">Revenue</p><p class="text-slate-700 font-medium">${esc(linkedAccount.revenue)}</p></div>` : ''}
        ${linkedAccount.lastContact ? `<div><p class="text-slate-400 mb-0.5">Last Contact</p><p class="text-slate-700 font-medium">${esc(linkedAccount.lastContact)}</p></div>` : ''}
      </div>
      ${linkedAccount.salesPlays?.length ? `<div class="flex flex-wrap gap-1.5 items-center"><span class="text-slate-400 text-xs mr-0.5">Plays:</span>${linkedAccount.salesPlays.map(p=>`<span class="text-xs px-2 py-0.5 rounded-full border ${PLAY_COLORS[p]||'bg-slate-50 text-slate-600 border-slate-200'}">${esc(p)}</span>`).join('')}</div>` : ''}
      ${linkedAccount.techStack?.length  ? `<div class="flex flex-wrap gap-1.5 items-center"><span class="text-slate-400 text-xs mr-0.5">Tech:</span>${linkedAccount.techStack.map(t=>`<span class="bg-white border border-slate-200 text-slate-600 text-xs px-1.5 py-0.5 rounded">${esc(t)}</span>`).join('')}</div>` : ''}
      ${linkedAccount.nextAction ? `<div class="bg-white/70 rounded-lg px-3 py-2 text-xs"><span class="text-slate-400">Next action: </span><span class="text-slate-700">${esc(linkedAccount.nextAction)}</span>${linkedAccount.nextActionDate ? `<span class="text-slate-400"> · due ${esc(linkedAccount.nextActionDate)}</span>` : ''}</div>` : ''}
      ${linkedAccount.notes ? `<div class="bg-white/70 rounded-lg px-3 py-2 text-xs text-slate-600 whitespace-pre-line">${esc(linkedAccount.notes)}</div>` : ''}
      ${(linkedAccount.website||linkedAccount.linkedin||linkedAccount.salesforceId) ? `<div class="flex items-center gap-3 text-xs">${linkedAccount.website?`<a href="${esc(linkedAccount.website)}" target="_blank" class="text-blue-500 hover:underline">🌐 Website</a>`:''}${linkedAccount.linkedin?`<a href="${esc(linkedAccount.linkedin)}" target="_blank" class="text-blue-500 hover:underline">💼 LinkedIn</a>`:''}${linkedAccount.salesforceId?`<span class="text-slate-400">SF: ${esc(linkedAccount.salesforceId)}</span>`:''}</div>` : ''}
    </div>` : ''}

    <!-- Attendees -->
    <div>
      <div class="flex items-center justify-between mb-2">
        <label class="text-slate-600 text-xs font-medium">Attendees</label>
        <button onclick="addAttendee()" class="text-blue-500 hover:text-blue-700 text-xs flex items-center gap-1 hover:underline">+ Add person</button>
      </div>
      <div id="attendees-list" class="space-y-2">
        ${(s.attendees||[]).map((a,i) => renderAttendeeRow(a, i)).join('')}
      </div>
    </div>

    <!-- Past Correspondences -->
    <div>
      <label class="block text-slate-600 text-xs font-medium mb-1.5">Past Correspondences</label>
      <textarea id="field-correspondences" rows="4"
        placeholder="Paste emails, LinkedIn messages, meeting notes, or anything relevant from previous touchpoints…"
        oninput="updateField('correspondences', this.value)"
        class="w-full bg-white border border-slate-200 text-slate-800 text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-blue-400 placeholder-slate-400 resize-none shadow-sm">${esc(s.correspondences||'')}</textarea>
    </div>

    <!-- Sales Plays -->
    <div>
      <label class="block text-slate-600 text-xs font-medium mb-2">Sales Plays to Run</label>
      <div class="flex flex-wrap gap-2">
        ${playOptions.map(p => `
          <label class="flex items-center gap-1.5 cursor-pointer">
            <input type="checkbox" value="${p}" ${(s.salesPlays||[]).includes(p)?'checked':''}
              onchange="togglePlay('${p}', this.checked)">
            <span class="text-xs px-2.5 py-1 rounded-full border ${PLAY_COLORS[p]||'bg-slate-50 text-slate-600 border-slate-200'}">${p}</span>
          </label>`).join('')}
      </div>
    </div>

    <!-- Products to Position -->
    <div>
      <label class="block text-slate-600 text-xs font-medium mb-1.5">Products / Solutions to Position</label>
      <input type="text" id="field-products" value="${esc(s.products||'')}"
        placeholder="e.g. Data Cloud, Snowpark, Cortex AI — separate with commas"
        oninput="updateField('products', this.value)"
        class="w-full bg-white border border-slate-200 text-slate-800 text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-blue-400 placeholder-slate-400 shadow-sm">
    </div>

    <!-- API Key + Generate -->
    <div class="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
      <div class="flex items-center justify-between">
        <div>
          <p class="text-slate-700 text-sm font-semibold">Generate Discovery Framework</p>
          <p class="text-slate-400 text-xs mt-0.5">Uses your training examples + call context to build a tailored framework</p>
        </div>
      </div>
      <div class="flex gap-2">
        <input type="password" id="api-key-input" value="${esc(apiKey)}"
          placeholder="Anthropic API key (sk-ant-…)"
          class="flex-1 bg-white border border-slate-200 text-slate-800 text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-blue-400 placeholder-slate-400"
          oninput="localStorage.setItem('scc_api_key', this.value)">
        <button onclick="generateFramework()" id="gen-btn"
          class="bg-blue-600 hover:bg-blue-500 text-white text-sm px-5 py-2 rounded-lg font-medium transition-all shadow-sm whitespace-nowrap">
          ✨ Generate Framework
        </button>
      </div>
      <p class="text-slate-400 text-xs">Your API key is stored locally in your browser and never sent anywhere except directly to Anthropic.</p>
    </div>

    <!-- Generated Framework -->
    ${s.generatedFramework ? `
    <div>
      <div class="flex items-center justify-between mb-2">
        <label class="text-slate-700 text-xs font-semibold">Generated Discovery Framework</label>
        <button onclick="generateFramework()" class="text-blue-500 hover:underline text-xs">↻ Regenerate</button>
      </div>
      <textarea id="field-framework" rows="28"
        oninput="updateField('generatedFramework', this.value)"
        class="w-full bg-white border border-slate-200 text-slate-800 text-sm rounded-xl px-4 py-3 focus:outline-none focus:border-blue-400 resize-none font-mono shadow-sm leading-relaxed">${esc(s.generatedFramework)}</textarea>
      <div class="flex gap-2 mt-2">
        <button onclick="switchTab('postcall')" class="bg-emerald-600 hover:bg-emerald-500 text-white text-xs px-4 py-2 rounded-lg font-medium transition-all shadow-sm">
          Call complete → Add notes
        </button>
        <button onclick="copyFramework()" class="text-slate-500 hover:text-slate-800 text-xs px-3 py-2 rounded-lg border border-slate-200 hover:bg-slate-100 transition-all">
          📋 Copy
        </button>
      </div>
    </div>` : ''}`;
}

// ─── ATTENDEE ROW ─────────────────────────────────────────────
function renderAttendeeRow(a, i) {
  return `
    <div class="flex gap-2 items-center" id="attendee-row-${i}">
      <input type="text" value="${esc(a.name||'')}" placeholder="Full name"
        oninput="updateAttendee(${i}, 'name', this.value)"
        class="flex-1 bg-white border border-slate-200 text-slate-800 text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-blue-400 placeholder-slate-400">
      <input type="text" value="${esc(a.title||'')}" placeholder="Title / Role"
        oninput="updateAttendee(${i}, 'title', this.value)"
        class="flex-1 bg-white border border-slate-200 text-slate-800 text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-blue-400 placeholder-slate-400">
      <input type="url" value="${esc(a.linkedin||'')}" placeholder="LinkedIn URL"
        oninput="updateAttendee(${i}, 'linkedin', this.value)"
        class="flex-1 bg-white border border-slate-200 text-slate-800 text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-blue-400 placeholder-slate-400">
      <button onclick="removeAttendee(${i})" class="text-slate-300 hover:text-red-400 text-lg leading-none px-1 transition-all">✕</button>
    </div>`;
}

function addAttendee() {
  if (!activeSession) return;
  activeSession.attendees = activeSession.attendees || [];
  activeSession.attendees.push({ name:'', title:'', linkedin:'' });
  autoSave();
  const list = document.getElementById('attendees-list');
  const i = activeSession.attendees.length - 1;
  list.insertAdjacentHTML('beforeend', renderAttendeeRow(activeSession.attendees[i], i));
}

function removeAttendee(i) {
  if (!activeSession) return;
  activeSession.attendees.splice(i, 1);
  autoSave();
  document.getElementById(`attendee-row-${i}`)?.remove();
}

function updateAttendee(i, field, value) {
  if (!activeSession) return;
  activeSession.attendees[i][field] = value;
  autoSave();
}

// ─── POST-CALL TAB ────────────────────────────────────────────
function renderPostCallTab(s) {
  const apiKey = localStorage.getItem('scc_api_key') || '';
  return `
    <!-- Transcript -->
    <div>
      <label class="block text-slate-600 text-xs font-medium mb-1.5">Call Transcript</label>
      <textarea id="field-transcript" rows="10"
        placeholder="Paste the full call transcript here (Gong, Zoom AI, Otter, or your own notes)…"
        oninput="updateField('transcript', this.value)"
        class="w-full bg-white border border-slate-200 text-slate-800 text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-blue-400 placeholder-slate-400 resize-none shadow-sm">${esc(s.transcript||'')}</textarea>
    </div>

    <!-- Additional Notes -->
    <div>
      <label class="block text-slate-600 text-xs font-medium mb-1.5">Additional Notes</label>
      <textarea id="field-postcall-notes" rows="4"
        placeholder="Anything not in the transcript — reactions, body language, side conversations, your gut feel…"
        oninput="updateField('postCallNotes', this.value)"
        class="w-full bg-white border border-slate-200 text-slate-800 text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-blue-400 placeholder-slate-400 resize-none shadow-sm">${esc(s.postCallNotes||'')}</textarea>
    </div>

    <!-- Generate Next Steps -->
    <div class="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
      <div>
        <p class="text-slate-700 text-sm font-semibold">Generate Next Steps</p>
        <p class="text-slate-400 text-xs mt-0.5">Analyzes your transcript and notes to extract key takeaways, action items, and account profile updates</p>
      </div>
      <div class="flex gap-2">
        <input type="password" id="api-key-input-post" value="${esc(apiKey)}"
          placeholder="Anthropic API key (sk-ant-…)"
          class="flex-1 bg-white border border-slate-200 text-slate-800 text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-blue-400 placeholder-slate-400"
          oninput="localStorage.setItem('scc_api_key', this.value)">
        <button onclick="generateNextSteps()" id="gen-ns-btn"
          class="bg-emerald-600 hover:bg-emerald-500 text-white text-sm px-5 py-2 rounded-lg font-medium transition-all shadow-sm whitespace-nowrap">
          ✨ Generate Next Steps
        </button>
      </div>
    </div>

    <!-- Generated Next Steps -->
    ${s.generatedNextSteps ? `
    <div>
      <div class="flex items-center justify-between mb-2">
        <label class="text-slate-700 text-xs font-semibold">Generated Next Steps & Takeaways</label>
        <button onclick="generateNextSteps()" class="text-blue-500 hover:underline text-xs">↻ Regenerate</button>
      </div>
      <textarea id="field-nextsteps" rows="18"
        oninput="updateField('generatedNextSteps', this.value)"
        class="w-full bg-white border border-slate-200 text-slate-800 text-sm rounded-xl px-4 py-3 focus:outline-none focus:border-blue-400 resize-none font-mono shadow-sm leading-relaxed">${esc(s.generatedNextSteps)}</textarea>
      ${s.accountId ? `
      <div class="mt-3 flex gap-2 items-center">
        <button onclick="pushToAccount()" id="push-btn"
          class="${s.pushedToAccount ? 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200' : 'bg-blue-600 hover:bg-blue-500 text-white shadow-sm'} text-xs px-4 py-2 rounded-lg font-medium transition-all">
          ${s.pushedToAccount ? '✓ Pushed to Account' : '→ Push to Account Profile'}
        </button>
        <span class="text-slate-400 text-xs">Updates the linked account's notes and next action in Account Strategy</span>
      </div>` : `<p class="text-slate-400 text-xs mt-2">Link an account in Pre-Call Prep to push updates to Account Strategy.</p>`}
    </div>` : ''}`;
}

// ─── TAB SWITCH ───────────────────────────────────────────────
function switchTab(tab) {
  activeTab = tab;
  renderEditor();
}

// ─── FIELD UPDATES ────────────────────────────────────────────
function updateField(field, value) {
  if (!activeSession) return;
  activeSession[field] = value;
  if (field === 'companyName') renderSessionList();
  if (field === 'callDate') {
    const el = document.querySelector('#editor-area .text-slate-400.text-xs.mt-0\\.5');
    if (el) el.textContent = value
      ? 'Call: ' + new Date(value+'T00:00:00').toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'})
      : 'No date set';
  }
  autoSave();
}

function togglePlay(play, checked) {
  if (!activeSession) return;
  activeSession.salesPlays = activeSession.salesPlays || [];
  if (checked) { if (!activeSession.salesPlays.includes(play)) activeSession.salesPlays.push(play); }
  else activeSession.salesPlays = activeSession.salesPlays.filter(p => p !== play);
  autoSave();
}

// ─── ACCOUNT SEARCH ──────────────────────────────────────────
function filterAccountSearch(query) {
  const resultsEl = document.getElementById('account-search-results');
  if (!resultsEl) return;
  const accts = JSON.parse(localStorage.getItem('scc_v1') || '[]');
  const q = query.toLowerCase().trim();
  const matches = accts.filter(a =>
    !q ||
    a.company.toLowerCase().includes(q) ||
    (a.industry || '').toLowerCase().includes(q)
  ).sort((a, b) => {
    const aStart = a.company.toLowerCase().startsWith(q);
    const bStart = b.company.toLowerCase().startsWith(q);
    if (aStart && !bStart) return -1;
    if (!aStart && bStart) return 1;
    if (a.tier !== b.tier) return a.tier - b.tier;
    return a.company.localeCompare(b.company);
  });
  if (!matches.length) {
    resultsEl.innerHTML = `<div class="px-3 py-3 text-slate-400 text-xs text-center">No accounts found</div>`;
  } else {
    resultsEl.innerHTML = matches.map(a => `
      <button type="button" onmousedown="linkAccount('${a.id}')"
        class="w-full text-left px-3 py-2.5 hover:bg-blue-50 flex items-center gap-2 border-b border-slate-100 last:border-0 transition-colors">
        <span class="flex-1 min-w-0">
          <span class="text-slate-800 text-sm font-medium">${esc(a.company)}</span>
          ${a.industry ? `<span class="text-slate-400 text-xs ml-1.5">· ${esc(a.industry)}</span>` : ''}
        </span>
        <span class="text-xs px-1.5 py-0.5 rounded border font-medium tier-${a.tier} flex-shrink-0">T${a.tier}</span>
      </button>`).join('');
  }
  resultsEl.classList.remove('hidden');
}

function closeAccountSearch() {
  const el = document.getElementById('account-search-results');
  if (el) el.classList.add('hidden');
}

function linkAccount(accountId) {
  if (!activeSession) return;
  activeSession.accountId = accountId;
  if (accountId) {
    const acc = getAccount(accountId);
    if (acc && !activeSession.companyName) {
      activeSession.companyName = acc.company;
      const el = document.getElementById('field-company');
      if (el) el.value = acc.company;
    }
  }
  autoSave();
  renderEditor(); // refresh to show/hide linked account card
}

let saveTimer = null;
function autoSave() {
  if (activeSession) activeSession.updatedAt = new Date().toISOString();
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => { saveAll(); renderSessionList(); }, 400);
}

function deleteSession(id) {
  if (!confirm('Delete this discovery session?')) return;
  sessions = sessions.filter(s => s.id !== id);
  saveAll();
  activeSession = sessions.length > 0 ? sessions[0] : null;
  renderSessionList();
  activeSession ? openSession(activeSession.id) : showEmptyState();
}

// ─── FRAMEWORK GENERATION ────────────────────────────────────
async function generateFramework() {
  const apiKey = localStorage.getItem('scc_api_key') || document.getElementById('api-key-input')?.value || '';
  if (!apiKey) { alert('Please enter your Anthropic API key first.'); return; }
  if (!activeSession) return;

  const btn = document.getElementById('gen-btn');
  if (btn) { btn.disabled = true; btn.textContent = '⏳ Generating…'; }

  const s = activeSession;
  const linkedAccount = s.accountId ? getAccount(s.accountId) : null;

  // Build few-shot examples from training data
  const examplesText = (typeof DISCOVERY_EXAMPLES !== 'undefined' ? DISCOVERY_EXAMPLES : [])
    .slice(0, 5) // use up to 5 examples to stay within token limits
    .map(ex => `
EXAMPLE — ${ex.label}
Industry: ${ex.industry} | Sales Play: ${ex.salesPlay} | Size: ${ex.companySize}
CONTEXT: ${ex.context.trim()}
FRAMEWORK:
${ex.framework.trim()}
---`).join('\n');

  const systemPrompt = `You are an elite enterprise B2B sales coach who specializes in technical discovery calls. Your frameworks are precise, conversational, and help sales reps uncover genuine pain, build trust, multi-thread, and advance deals.

Here are examples of discovery frameworks that have worked well:

${examplesText || 'No examples provided yet — generate a strong framework based on the context.'}

When generating a framework, follow this structure:
1. OPENING (with agenda-setting and rapport)
2. SITUATIONAL QUESTIONS (understand current state)
3. PAIN DISCOVERY (uncover problems and impact)
4. TECHNICAL DISCOVERY (understand the environment)
5. DECISION PROCESS (qualify budget, authority, timeline)
6. POSITIONING MOMENTS (where to naturally weave in value — be specific)
7. CLOSE / NEXT STEPS (how to advance)

Make questions feel conversational and natural. Mark the 2-3 most powerful questions with [KEY]. Keep it practical — the rep should be able to use this framework in the actual call.`;

  const userPrompt = `Generate a tailored discovery call framework for this situation:

COMPANY: ${s.companyName || 'Unknown'}
${linkedAccount ? `INDUSTRY: ${linkedAccount.industry || 'Unknown'}
TIER: ${linkedAccount.tier}
CURRENT STATUS: ${linkedAccount.status}
TECH STACK: ${(linkedAccount.techStack||[]).join(', ') || 'Unknown'}
REVENUE POTENTIAL: ${linkedAccount.revenue || 'Unknown'}
ACCOUNT NOTES: ${linkedAccount.notes || 'None'}` : ''}

ATTENDEES:
${(s.attendees||[]).filter(a=>a.name).map(a=>`• ${a.name}${a.title ? ' — '+a.title : ''}`).join('\n') || '• Unknown'}

PAST CORRESPONDENCES:
${s.correspondences || 'None provided'}

SALES PLAYS: ${(s.salesPlays||[]).join(', ') || 'None specified'}

PRODUCTS / SOLUTIONS TO POSITION: ${s.products || 'Not specified'}

Generate a complete, specific discovery framework I can use in this call.`;

  try {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-6',
        max_tokens: 4096,
        system: systemPrompt,
        messages: [{ role: 'user', content: userPrompt }],
      }),
    });
    const data = await res.json();
    if (data.error) throw new Error(data.error.message);
    const framework = data.content?.[0]?.text || '';
    activeSession.generatedFramework = framework;
    activeSession.status = 'prep';
    autoSave();
    renderEditor();
  } catch (err) {
    alert(`Generation failed: ${err.message}`);
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = '✨ Generate Framework'; }
  }
}

// ─── NEXT STEPS GENERATION ───────────────────────────────────
async function generateNextSteps() {
  const apiKey = localStorage.getItem('scc_api_key') || document.getElementById('api-key-input-post')?.value || '';
  if (!apiKey) { alert('Please enter your Anthropic API key first.'); return; }
  if (!activeSession) return;
  if (!activeSession.transcript && !activeSession.postCallNotes) {
    alert('Please add a transcript or notes before generating next steps.'); return;
  }

  const btn = document.getElementById('gen-ns-btn');
  if (btn) { btn.disabled = true; btn.textContent = '⏳ Analyzing…'; }

  const s = activeSession;
  const linkedAccount = s.accountId ? getAccount(s.accountId) : null;

  const systemPrompt = `You are an expert enterprise sales coach. Analyze this discovery call transcript and notes, then produce a clear, structured post-call summary that helps the rep advance the deal.`;

  const userPrompt = `Analyze this discovery call and produce a structured summary.

COMPANY: ${s.companyName}
ATTENDEES: ${(s.attendees||[]).filter(a=>a.name).map(a=>`${a.name}${a.title?' ('+a.title+')':''}`).join(', ')}
SALES PLAYS: ${(s.salesPlays||[]).join(', ')}
PRODUCTS POSITIONED: ${s.products || 'N/A'}
${linkedAccount ? `CURRENT ACCOUNT NOTES: ${linkedAccount.notes || 'None'}` : ''}

TRANSCRIPT:
${s.transcript || 'No transcript provided'}

ADDITIONAL NOTES:
${s.postCallNotes || 'None'}

Produce your analysis in this exact format:

## KEY TAKEAWAYS
[3-5 bullet points of the most important things learned]

## CONFIRMED PAIN POINTS
[Specific pain points the prospect confirmed, with their exact words where possible]

## BUYING SIGNALS
[Anything that indicated genuine interest or urgency]

## RED FLAGS / RISKS
[Any concerns, objections, or deal risks surfaced]

## NEXT STEPS
[Specific, time-bound action items — format as: Action | Owner | Due Date]

## ACCOUNT PROFILE UPDATES
[Specific fields to update in the Account Strategy profile — status, next action, notes additions, tech stack changes, sales play adjustments]

## RECOMMENDED SALES PLAY ADJUSTMENT
[Should we change or add a sales play based on what we learned? Why?]`;

  try {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-6',
        max_tokens: 2048,
        system: systemPrompt,
        messages: [{ role: 'user', content: userPrompt }],
      }),
    });
    const data = await res.json();
    if (data.error) throw new Error(data.error.message);
    const nextSteps = data.content?.[0]?.text || '';
    activeSession.generatedNextSteps = nextSteps;
    activeSession.status = 'completed';
    autoSave();
    renderEditor();
  } catch (err) {
    alert(`Generation failed: ${err.message}`);
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = '✨ Generate Next Steps'; }
  }
}

// ─── PUSH TO ACCOUNT ─────────────────────────────────────────
function pushToAccount() {
  if (!activeSession?.accountId) return;
  if (activeSession.pushedToAccount) return;

  const accounts = JSON.parse(localStorage.getItem('scc_v1') || '[]');
  const idx = accounts.findIndex(a => a.id === activeSession.accountId);
  if (idx === -1) { alert('Linked account not found.'); return; }

  const s  = activeSession;
  const acc = accounts[idx];
  const callDateStr = s.callDate
    ? new Date(s.callDate+'T00:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})
    : 'Unknown date';

  // Append to notes
  const noteAppend = `\n\n[Discovery Call ${callDateStr}]\n${s.postCallNotes || ''}\n\nNext Steps (AI):\n${s.generatedNextSteps?.slice(0, 600) || ''}`;
  acc.notes = (acc.notes || '') + noteAppend;

  // Update status to In Progress if was No Contact or Researching
  if (['No Contact','Researching'].includes(acc.status)) acc.status = 'In Progress';

  // Update last contact date
  if (s.callDate) acc.lastContact = s.callDate;

  // Update sales plays — merge in any new ones from discovery
  acc.salesPlays = [...new Set([...(acc.salesPlays||[]), ...(s.salesPlays||[])])];

  // Save
  accounts[idx] = acc;
  localStorage.setItem('scc_v1', JSON.stringify(accounts));

  activeSession.pushedToAccount = true;
  autoSave();

  const btn = document.getElementById('push-btn');
  if (btn) { btn.textContent = '✓ Pushed to Account'; btn.className = btn.className.replace('bg-blue-600 hover:bg-blue-500 text-white shadow-sm','bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200'); btn.disabled = true; }

  // Toast
  showToast(`✓ Account profile for ${acc.company} updated in Account Strategy`);
}

// ─── COPY FRAMEWORK ───────────────────────────────────────────
function copyFramework() {
  const text = activeSession?.generatedFramework || '';
  navigator.clipboard.writeText(text).then(() => showToast('Framework copied to clipboard'));
}

// ─── KEYBOARD ────────────────────────────────────────────────
document.addEventListener('keydown', e => {
  if ((e.metaKey || e.ctrlKey) && e.key === 'n') { e.preventDefault(); newSession(); }
  if (e.key === 'Escape') closeProfile();
});

// ─── START ───────────────────────────────────────────────────
init();
