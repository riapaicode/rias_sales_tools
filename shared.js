// ═══════════════════════════════════════════════════════════════
//  SHARED UTILITIES  (shared.js)
//  Loaded FIRST on every page. Provides:
//    • Feature catalog + left sidebar  →  initSidebar(pageId)
//    • Profile modal  →  openProfile / saveProfile / closeProfile
//    • showToast(msg)
//    • esc(s)  — HTML-escape helper
// ═══════════════════════════════════════════════════════════════

// ─── SAMPLE ACCOUNTS (initial seed) ─────────────────────────
// Written to scc_v1 ONCE if localStorage is empty.
// After that, the user's own data is used and this is never touched.
const SAMPLE = [
  { id:'1',  company:'Salesforce',         tier:1, industry:'Technology',          salesPlays:['Expansion','Executive Alignment'],          techStack:['Salesforce','MuleSoft','Slack','Tableau'],         status:'Active',      lastContact:'2026-05-20', nextAction:'QBR prep + exec sponsor call',            nextActionDate:'2026-05-25', revenue:'$250K ARR', website:'https://salesforce.com',      linkedin:'', salesforceId:'SF-001', notes:'Champion is VP of Sales Ops. Expanding into Service Cloud.' },
  { id:'2',  company:'JPMorgan Chase',     tier:1, industry:'Financial Services',  salesPlays:['New Logo','Executive Alignment'],            techStack:['SAP','Oracle','Bloomberg','AWS'],                  status:'In Progress', lastContact:'2026-05-15', nextAction:'Send security compliance deck',           nextActionDate:'2026-05-24', revenue:'$500K ARR', website:'https://jpmorganchase.com',   linkedin:'', salesforceId:'SF-002', notes:'Multi-threaded with 3 stakeholders. Legal review pending.' },
  { id:'3',  company:'Adobe',              tier:1, industry:'Technology',          salesPlays:['Competitive Displacement','Multi-Thread'],   techStack:['Adobe Experience Cloud','Azure','Marketo'],        status:'Researching', lastContact:'2026-05-10', nextAction:'Identify new champion after reorg',       nextActionDate:'2026-05-26', revenue:'$180K ARR', website:'https://adobe.com',            linkedin:'', salesforceId:'SF-003', notes:'Internal reorg slowed progress. Re-engaging through product team.' },
  { id:'4',  company:'Snowflake',          tier:1, industry:'Technology',          salesPlays:['Expansion','Upsell/Cross-sell'],             techStack:['Snowflake','dbt','Fivetran','Tableau','AWS'],      status:'Active',      lastContact:'2026-05-21', nextAction:'Co-sell with data team',                  nextActionDate:'2026-05-28', revenue:'$320K ARR', website:'https://snowflake.com',        linkedin:'', salesforceId:'SF-004', notes:'Expanding into EMEA team. Fast-growing.' },
  { id:'5',  company:'Goldman Sachs',      tier:1, industry:'Financial Services',  salesPlays:['New Logo','Executive Alignment'],            techStack:['Java custom','Oracle','Splunk','Palantir'],        status:'No Contact',  lastContact:'',           nextAction:'Research IT stakeholders via ZoomInfo',   nextActionDate:'2026-05-27', revenue:'$400K ARR', website:'https://goldmansachs.com',     linkedin:'', salesforceId:'',       notes:'Never engaged. High-value new logo. Need intro through network.' },
  { id:'6',  company:'HubSpot',            tier:2, industry:'Technology',          salesPlays:['Win-Back','Expansion'],                      techStack:['HubSpot','AWS','Segment','Intercom'],              status:'Nurture',     lastContact:'2026-04-01', nextAction:'Re-engage with new product announcement',  nextActionDate:'2026-06-01', revenue:'$80K ARR',  website:'https://hubspot.com',          linkedin:'', salesforceId:'SF-006', notes:'Lost deal 6 months ago. New product angle could reopen.' },
  { id:'7',  company:'Stripe',             tier:2, industry:'FinTech',             salesPlays:['New Logo','Tech Stack Replacement'],         techStack:['Stripe','AWS','Datadog','PagerDuty'],              status:'Researching', lastContact:'2026-05-12', nextAction:'Technical POC scoping call',              nextActionDate:'2026-05-29', revenue:'$120K ARR', website:'https://stripe.com',           linkedin:'', salesforceId:'',       notes:'Very technical buyer. Need strong SE support for POC.' },
  { id:'8',  company:'Workday',            tier:2, industry:'Technology',          salesPlays:['Competitive Displacement'],                  techStack:['Workday','Oracle HCM','SAP','ServiceNow'],         status:'In Progress', lastContact:'2026-05-08', nextAction:'Competitive ROI analysis',                nextActionDate:'2026-05-30', revenue:'$200K ARR', website:'https://workday.com',          linkedin:'', salesforceId:'SF-008', notes:'On legacy system. Strong opportunity if we can show TCO.' },
  { id:'9',  company:'Figma',              tier:2, industry:'Technology',          salesPlays:['Expansion','Multi-Thread'],                  techStack:['Figma','AWS','Notion','Linear','GitHub'],          status:'Active',      lastContact:'2026-05-18', nextAction:'Expand into engineering team',             nextActionDate:'2026-06-05', revenue:'$60K ARR',  website:'https://figma.com',            linkedin:'', salesforceId:'SF-009', notes:'Design team loves us. Engineering expansion is the play.' },
  { id:'10', company:'Coinbase',           tier:2, industry:'FinTech',             salesPlays:['New Logo','Executive Alignment'],            techStack:['AWS','Kubernetes','Datadog','GitHub'],             status:'No Contact',  lastContact:'',           nextAction:'Find warm intro via LinkedIn',             nextActionDate:'2026-06-10', revenue:'$150K ARR', website:'https://coinbase.com',         linkedin:'', salesforceId:'',       notes:'Fast-growing, lots of infra spend.' },
  { id:'11', company:'Zendesk',            tier:2, industry:'Technology',          salesPlays:['Win-Back','Tech Stack Replacement'],         techStack:['Zendesk','AWS','Salesforce','Kafka'],              status:'Nurture',     lastContact:'2026-03-15', nextAction:'Check in after Q2 ends',                  nextActionDate:'2026-07-01', revenue:'$90K ARR',  website:'https://zendesk.com',          linkedin:'', salesforceId:'SF-011', notes:'Budget frozen. Revisit in Q3.' },
  { id:'12', company:'Acme Regional Bank', tier:3, industry:'Financial Services',  salesPlays:['New Logo'],                                  techStack:['Fiserv','Microsoft 365'],                          status:'No Contact',  lastContact:'',           nextAction:'Cold email sequence',                      nextActionDate:'2026-06-01', revenue:'$20K ARR',  website:'', linkedin:'', salesforceId:'', notes:'' },
  { id:'13', company:'MedTech Solutions',  tier:3, industry:'Healthcare',          salesPlays:['New Logo'],                                  techStack:['Epic','Azure','Cerner'],                           status:'No Contact',  lastContact:'',           nextAction:'Research decision maker',                 nextActionDate:'2026-06-03', revenue:'$30K ARR',  website:'', linkedin:'', salesforceId:'', notes:'' },
  { id:'14', company:'RetailChain Corp',   tier:3, industry:'Retail',              salesPlays:['New Logo','Tech Stack Replacement'],         techStack:['SAP','Shopify','Klaviyo'],                         status:'Researching', lastContact:'2026-05-05', nextAction:'Follow up on intro email',                nextActionDate:'2026-05-26', revenue:'$25K ARR',  website:'', linkedin:'', salesforceId:'', notes:'Initial interest shown. Need to qualify.' },
  { id:'15', company:'EduTech Partners',   tier:3, industry:'Education',           salesPlays:['New Logo'],                                  techStack:['Canvas','Zoom','Google Workspace'],                status:'No Contact',  lastContact:'',           nextAction:'Add to cold sequence',                    nextActionDate:'2026-06-15', revenue:'$15K ARR',  website:'', linkedin:'', salesforceId:'', notes:'' },
];

// Seed scc_v1 immediately — runs on every page before any other JS touches it.
// Seeds if the key is missing OR if it's an empty array (broken first-load).
// Never overwrites real user data.
(function seedAccounts() {
  const raw = localStorage.getItem('scc_v1');
  const empty = !raw || JSON.parse(raw).length === 0;
  if (empty) localStorage.setItem('scc_v1', JSON.stringify(SAMPLE));
})();

// ─── FEATURE CATALOG ─────────────────────────────────────────
// Add new features here; set comingSoon: true until the page exists.
const ALL_FEATURES = [
  {
    id:          'accounts',
    name:        'Account Strategy',
    icon:        '📊',
    url:         'index.html',
    description: 'Track and tier your accounts, manage plays and pipeline.',
    comingSoon:  false,
  },
  {
    id:          'disco',
    name:        'Disco Call',
    icon:        '🎙',
    url:         'discovery.html',
    description: 'AI-powered discovery call frameworks and post-call summaries.',
    comingSoon:  false,
  },
  {
    id:          'email',
    name:        'Email Templates',
    icon:        '📧',
    url:         null,
    description: 'Build and manage multi-touch outreach sequences.',
    comingSoon:  true,
  },
  {
    id:          'pipeline',
    name:        'Pipeline Tracker',
    icon:        '📈',
    url:         null,
    description: 'Track deal stages, velocity, and forecast.',
    comingSoon:  true,
  },
  {
    id:          'outreach',
    name:        'Outreach Planner',
    icon:        '🎯',
    url:         null,
    description: 'Plan and schedule weekly outreach cadences by tier.',
    comingSoon:  true,
  },
  {
    id:          'battlecard',
    name:        'Battle Cards',
    icon:        '⚔️',
    url:         null,
    description: 'Quick-access competitive intelligence and objection handling.',
    comingSoon:  true,
  },
  {
    id:          'callplan',
    name:        'Call Planner',
    icon:        '📞',
    url:         null,
    description: 'Weekly call lists and daily priorities, auto-sorted by tier.',
    comingSoon:  true,
  },
];

function getActiveFeatureIds() {
  const saved = localStorage.getItem('scc_features');
  return saved ? JSON.parse(saved) : ['accounts', 'disco'];
}

function setActiveFeatureIds(ids) {
  localStorage.setItem('scc_features', JSON.stringify(ids));
}

// ─── SIDEBAR ─────────────────────────────────────────────────
function initSidebar(currentPageId) {
  const container = document.getElementById('sidebar');
  if (!container) return;
  const activeIds      = getActiveFeatureIds();
  const activeFeatures = ALL_FEATURES.filter(f => activeIds.includes(f.id) && f.url);
  container.innerHTML = `
    <a href="hub.html" title="Feature Hub" class="sidebar-icon${currentPageId === 'hub' ? ' active' : ''}">🏠</a>
    <div style="width:24px;height:1px;background:#e2e8f0;margin:4px 0 6px;"></div>
    ${activeFeatures.map(f =>
      `<a href="${f.url}" title="${f.name}" class="sidebar-icon${currentPageId === f.id ? ' active' : ''}">${f.icon}</a>`
    ).join('\n    ')}
  `;
}

// ─── PROFILE ─────────────────────────────────────────────────
// Each page's JS sets window.PAGE_PREFIX before calling loadProfile()
// if it wants "PageName · Site Title" in the browser tab.
// Leave it unset (or '') for just the site title.
let pendingAvatar = null;

function loadProfile() {
  const p    = JSON.parse(localStorage.getItem('scc_profile') || '{}');
  const site = p.siteTitle || 'Sales Command Center';
  const pfx  = window.PAGE_PREFIX;
  document.title = pfx ? `${pfx} · ${site}` : site;

  const el = document.getElementById('site-title');
  if (el) el.textContent = site;

  const initials = getInitials(p.name);
  const navInit  = document.getElementById('nav-initials');
  const navImg   = document.getElementById('nav-avatar-img');
  const btnInit  = document.getElementById('profile-btn-initials');
  const btnImg   = document.getElementById('profile-btn-img');

  if (navInit) navInit.textContent = initials;
  if (btnInit) btnInit.textContent = initials;

  if (p.avatar) {
    navInit?.classList.add('hidden');
    if (navImg) { navImg.src = p.avatar; navImg.classList.remove('hidden'); }
    btnInit?.classList.add('hidden');
    if (btnImg) { btnImg.src = p.avatar; btnImg.classList.remove('hidden'); }
  } else {
    navInit?.classList.remove('hidden');
    navImg?.classList.add('hidden');
    btnInit?.classList.remove('hidden');
    btnImg?.classList.add('hidden');
  }
}

function getInitials(name) {
  if (!name?.trim()) return '?';
  return name.trim().split(/\s+/).map(w => w[0].toUpperCase()).slice(0, 2).join('');
}

function openProfile() {
  const p = JSON.parse(localStorage.getItem('scc_profile') || '{}');
  pendingAvatar = null;
  const nameEl  = document.getElementById('profile-name');
  const titleEl = document.getElementById('profile-site-title');
  if (nameEl)  nameEl.value  = p.name || '';
  if (titleEl) titleEl.value = p.siteTitle || '';
  refreshAvatarPreview(p.avatar || null, getInitials(p.name));
  document.getElementById('profile-modal')?.classList.replace('hidden', 'flex');
}

function closeProfile() {
  pendingAvatar = null;
  document.getElementById('profile-modal')?.classList.replace('flex', 'hidden');
}

function saveProfile() {
  const p = JSON.parse(localStorage.getItem('scc_profile') || '{}');
  p.name      = document.getElementById('profile-name')?.value.trim()       || '';
  p.siteTitle = document.getElementById('profile-site-title')?.value.trim() || '';
  if (pendingAvatar !== null) {
    if (pendingAvatar) p.avatar = pendingAvatar;
    else               delete p.avatar;
  }
  localStorage.setItem('scc_profile', JSON.stringify(p));
  closeProfile();
  loadProfile();
  showToast('Profile saved');
}

function handleAvatarUpload(e) {
  const file = e.target.files[0]; if (!file) return;
  const reader = new FileReader();
  reader.onload = ev => {
    pendingAvatar = ev.target.result;
    refreshAvatarPreview(pendingAvatar,
      getInitials(document.getElementById('profile-name')?.value.trim()));
  };
  reader.readAsDataURL(file);
  e.target.value = '';
}

function removeAvatar() {
  pendingAvatar = '';
  refreshAvatarPreview(null,
    getInitials(document.getElementById('profile-name')?.value.trim()));
}

function refreshAvatarPreview(avatarSrc, initials) {
  const pi = document.getElementById('avatar-preview-initials');
  const pm = document.getElementById('avatar-preview-img');
  if (!pi || !pm) return;
  if (avatarSrc) {
    pi.classList.add('hidden');
    pm.src = avatarSrc; pm.classList.remove('hidden');
  } else {
    pm.classList.add('hidden'); pm.src = '';
    pi.textContent = initials || '?';
    pi.classList.remove('hidden');
  }
}

// Live-update initials preview while typing name in modal
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('profile-name')?.addEventListener('input', e => {
    if (!pendingAvatar) {
      const pi = document.getElementById('avatar-preview-initials');
      if (pi) pi.textContent = getInitials(e.target.value.trim()) || '?';
    }
  });
});

// ─── TOAST ───────────────────────────────────────────────────
function showToast(msg) {
  const t = document.createElement('div');
  t.className = 'fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] bg-slate-900 text-white text-sm px-5 py-3 rounded-2xl shadow-2xl pointer-events-none';
  t.style.animation = 'slideUp .2s ease-out';
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 3000);
}

// ─── HTML ESCAPE ─────────────────────────────────────────────
function esc(s) {
  return String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
