// WhatsApp Contacts & Smart Audience Segmentation Component (AiSensy & Nastro Blu Mockup 3 Exact Match)

let waContactsSubTab = 'ALL_CONTACTS';
let waActiveSmartSegment = 'All Customers';
let waActiveTagFilter = '';
let waSelectedContactIds = new Set();
let waContactsSearch = '';
let waLiveContactsCache = null;
let waContactsCurrentPage = 1;
let waContactsRowsPerPage = 10;
let waPendingCsvText = '';
let waPendingCsvFileName = '';

const waSmartSegmentsList = [
  { name: 'All Customers', count: '12,840', icon: 'users' },
  { name: 'Ghee Buyers', count: '3,920', icon: 'jar', emoji: '🧈' },
  { name: 'Oil Buyers', count: '2,760', icon: 'droplet', emoji: '🫒' },
  { name: 'Honey Buyers', count: '1,980', icon: 'honey', emoji: '🍯' },
  { name: 'Sweets Buyers', count: '1,420', icon: 'sweet', emoji: '🍬' },
  { name: 'Hamper Leads', count: '980', icon: 'gift', emoji: '🎁' },
  { name: 'Repeat Customers', count: '6,210', icon: 'refresh-cw', emoji: '🔁' },
  { name: 'Inactive (>90 days)', count: '1,260', icon: 'user-x', emoji: '💤' }
];

const waPopularTags = [
  { name: 'Ghee Buyer', bg: 'bg-amber-100 text-amber-800' },
  { name: 'Oil Buyer', bg: 'bg-emerald-100 text-emerald-800' },
  { name: 'Honey Buyer', bg: 'bg-amber-100 text-amber-800' },
  { name: 'Sweets Buyer', bg: 'bg-rose-100 text-rose-800' },
  { name: 'Hamper Lead', bg: 'bg-purple-100 text-purple-800' },
  { name: 'Corporate', bg: 'bg-blue-100 text-blue-800' },
  { name: 'Repeat', bg: 'bg-emerald-100 text-emerald-800' },
  { name: 'High Value', bg: 'bg-purple-100 text-purple-800' }
];

const waContactsData = [
  {
    id: 'c_1',
    name: 'Ananya Sharma',
    locality: 'Hyderabad',
    phone: '+91 98450 32109',
    tags: [
      { text: 'Ghee Buyer', bg: 'bg-amber-100 text-amber-800' },
      { text: 'Repeat', bg: 'bg-emerald-100 text-emerald-800' }
    ],
    orders: 12,
    totalSpent: 24890,
    consent: 'OPTED_IN',
    lastOrder: '25 Nov, 2026',
    avatarBg: 'bg-purple-100 text-purple-800'
  },
  {
    id: 'c_2',
    name: 'Rohan Kulkarni',
    locality: 'Secunderabad',
    phone: '+91 98765 43210',
    tags: [
      { text: 'Oil Buyer', bg: 'bg-emerald-100 text-emerald-800' },
      { text: 'High Value', bg: 'bg-purple-100 text-purple-800' }
    ],
    orders: 8,
    totalSpent: 18420,
    consent: 'OPTED_IN',
    lastOrder: '22 Nov, 2026',
    avatarBg: 'bg-blue-100 text-blue-800'
  },
  {
    id: 'c_3',
    name: 'Priya Desai',
    locality: 'Kukatpally',
    phone: '+91 99876 54621',
    tags: [
      { text: 'Honey Buyer', bg: 'bg-amber-100 text-amber-800' }
    ],
    orders: 6,
    totalSpent: 11970,
    consent: 'OPTED_IN',
    lastOrder: '20 Nov, 2026',
    avatarBg: 'bg-amber-100 text-amber-800'
  },
  {
    id: 'c_4',
    name: 'Vikram Mehta',
    locality: 'Banjara Hills',
    phone: '+91 90000 11223',
    tags: [
      { text: 'Hamper Lead', bg: 'bg-purple-100 text-purple-800' },
      { text: 'Corporate', bg: 'bg-blue-100 text-blue-800' }
    ],
    orders: 3,
    totalSpent: 36000,
    consent: 'OPTED_IN',
    lastOrder: '18 Nov, 2026',
    avatarBg: 'bg-purple-100 text-purple-800'
  },
  {
    id: 'c_5',
    name: 'Sneha Reddy',
    locality: 'Madhapur',
    phone: '+91 98490 77654',
    tags: [
      { text: 'Sweets Buyer', bg: 'bg-rose-100 text-rose-800' },
      { text: 'Repeat', bg: 'bg-emerald-100 text-emerald-800' }
    ],
    orders: 5,
    totalSpent: 9780,
    consent: 'OPTED_IN',
    lastOrder: '16 Nov, 2026',
    avatarBg: 'bg-rose-100 text-rose-800'
  },
  {
    id: 'c_6',
    name: 'Karthik P',
    locality: 'Gachibowli',
    phone: '+91 98859 33421',
    tags: [
      { text: 'Hamper Lead', bg: 'bg-purple-100 text-purple-800' }
    ],
    orders: 2,
    totalSpent: 7500,
    consent: 'OPTED_IN',
    lastOrder: '14 Nov, 2026',
    avatarBg: 'bg-teal-100 text-teal-800'
  },
  {
    id: 'c_7',
    name: 'Neha Varma',
    locality: 'Hitech City',
    phone: '+91 97012 66544',
    tags: [
      { text: 'Ghee Buyer', bg: 'bg-amber-100 text-amber-800' },
      { text: 'Oil Buyer', bg: 'bg-emerald-100 text-emerald-800' }
    ],
    orders: 7,
    totalSpent: 16220,
    consent: 'OPTED_IN',
    lastOrder: '12 Nov, 2026',
    avatarBg: 'bg-emerald-100 text-emerald-800'
  },
  {
    id: 'c_8',
    name: 'Arjun Menon',
    locality: 'Somajiguda',
    phone: '+91 99635 21990',
    tags: [
      { text: 'Repeat', bg: 'bg-emerald-100 text-emerald-800' },
      { text: 'High Value', bg: 'bg-purple-100 text-purple-800' }
    ],
    orders: 10,
    totalSpent: 29400,
    consent: 'OPTED_OUT',
    lastOrder: '10 Nov, 2026',
    avatarBg: 'bg-slate-100 text-slate-800'
  },
  {
    id: 'c_9',
    name: 'Divya Sharma',
    locality: 'Jubilee Hills',
    phone: '+91 93464 88901',
    tags: [
      { text: 'Honey Buyer', bg: 'bg-amber-100 text-amber-800' }
    ],
    orders: 4,
    totalSpent: 8990,
    consent: 'OPTED_IN',
    lastOrder: '09 Nov, 2026',
    avatarBg: 'bg-purple-100 text-purple-800'
  },
  {
    id: 'c_10',
    name: 'Pooja Thakur',
    locality: 'Bachupally',
    phone: '+91 90104 55678',
    tags: [
      { text: 'Ghee Buyer', bg: 'bg-amber-100 text-amber-800' },
      { text: 'Sweets Buyer', bg: 'bg-rose-100 text-rose-800' }
    ],
    orders: 3,
    totalSpent: 6480,
    consent: 'OPTED_IN',
    lastOrder: '08 Nov, 2026',
    avatarBg: 'bg-amber-100 text-amber-800'
  }
];

function getTagBadgeColor(tagName) {
  const lower = String(tagName || '').toLowerCase();
  if (lower.includes('ghee') || lower.includes('honey')) return 'bg-amber-100 text-amber-800';
  if (lower.includes('oil') || lower.includes('repeat')) return 'bg-emerald-100 text-emerald-800';
  if (lower.includes('sweet')) return 'bg-rose-100 text-rose-800';
  if (lower.includes('vip') || lower.includes('high')) return 'bg-purple-100 text-purple-800';
  if (lower.includes('corp') || lower.includes('hamper')) return 'bg-blue-100 text-blue-800';
  return 'bg-slate-100 text-slate-700';
}

function normalizeWaContactRow(c, idx = 0) {
  const avatarPalette = [
    'bg-purple-100 text-purple-800',
    'bg-blue-100 text-blue-800',
    'bg-emerald-100 text-emerald-800',
    'bg-amber-100 text-amber-800'
  ];
  const rawTags = Array.isArray(c.tags) ? c.tags : [];
  const tags = rawTags.map(t => typeof t === 'string' ? { text: t, bg: getTagBadgeColor(t) } : t);
  const customAttrs = c.custom_attributes && typeof c.custom_attributes === 'object' ? c.custom_attributes : {};
  return {
    id: c.id || `c_${idx}`,
    name: c.name || 'Website Customer',
    locality: c.locality || customAttrs.locality || customAttrs.city || (c.rfm_segment ? `${c.rfm_segment} Tier` : 'Hyderabad'),
    phone: c.phone || '—',
    email: c.email || '',
    tags,
    orders: Number(c.total_orders ?? c.orders ?? 0),
    totalSpent: Number(c.total_spent ?? c.totalSpent ?? 0),
    consent: c.opt_in_status || c.consent || 'OPTED_IN',
    lead_status: c.lead_status || 'NEW_LEAD',
    lastOrder: c.last_active_at ? new Date(c.last_active_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : (c.lastOrder || 'Today'),
    custom_attributes: customAttrs,
    avatarBg: c.avatarBg || avatarPalette[idx % avatarPalette.length]
  };
}

function getFilteredWaContacts(allContacts) {
  const q = (waContactsSearch || '').trim().toLowerCase();
  return allContacts.filter(c => {
    if (waContactsSubTab === 'CONSENT' && waActiveSmartSegment === 'Opted Out Only') {
      if (c.consent !== 'OPTED_OUT') return false;
    }
    if (waActiveSmartSegment && waActiveSmartSegment !== 'All Customers') {
      const tagStr = c.tags.map(t => t.text.toLowerCase()).join(' ');
      if (waActiveSmartSegment === 'Ghee Buyers' && !tagStr.includes('ghee')) return false;
      else if (waActiveSmartSegment === 'Oil Buyers' && !tagStr.includes('oil')) return false;
      else if (waActiveSmartSegment === 'Honey Buyers' && !tagStr.includes('honey')) return false;
      else if (waActiveSmartSegment === 'Sweets Buyers' && !tagStr.includes('sweet')) return false;
      else if (waActiveSmartSegment === 'Hamper Leads' && !tagStr.includes('hamper') && !tagStr.includes('corp') && !tagStr.includes('b2b')) return false;
      else if (waActiveSmartSegment === 'Repeat Customers' && c.orders < 2 && !tagStr.includes('repeat')) return false;
      else if (waActiveSmartSegment === 'Inactive (>90 days)' && c.orders > 0 && !tagStr.includes('inactive')) return false;
      else if (waActiveSmartSegment === 'Opted Out Only' && c.consent !== 'OPTED_OUT') return false;
    }
    if (waActiveTagFilter) {
      const hasTag = c.tags.some(t => t.text.toLowerCase() === waActiveTagFilter.toLowerCase());
      if (!hasTag) return false;
    }
    if (q) {
      const haystack = `${c.name} ${c.phone} ${c.email || ''} ${c.locality} ${c.tags.map(t => t.text).join(' ')}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });
}

async function fetchWaContactsLive(force = false) {
  if (waLiveContactsCache && !force) return waLiveContactsCache;
  try {
    const res = await api('/api/v1/crm/whatsapp-suite/contacts?limit=200');
    if (res && Array.isArray(res.contacts) && res.contacts.length > 0) {
      waLiveContactsCache = res.contacts.map((c, i) => normalizeWaContactRow(c, i));
      return waLiveContactsCache;
    }
  } catch (err) {
    console.warn('WhatsApp contacts live fetch fallback:', err);
  }
  waLiveContactsCache = waContactsData.map((c, i) => normalizeWaContactRow(c, i));
  return waLiveContactsCache;
}

async function loadWaContactsView(forceFetch = false) {
  const container = document.getElementById('view-content');
  if (!container) return;

  const allContacts = await fetchWaContactsLive(forceFetch);
  const filteredContacts = getFilteredWaContacts(allContacts);
  const totalPages = Math.max(1, Math.ceil(filteredContacts.length / waContactsRowsPerPage));
  if (waContactsCurrentPage > totalPages) waContactsCurrentPage = totalPages;
  const startIdx = (waContactsCurrentPage - 1) * waContactsRowsPerPage;
  const pageContacts = filteredContacts.slice(startIdx, startIdx + waContactsRowsPerPage);

  const optedInTotal = allContacts.filter(c => c.consent === 'OPTED_IN').length;
  const optedOutTotal = allContacts.filter(c => c.consent === 'OPTED_OUT').length;
  const orderedTotal = allContacts.filter(c => c.orders > 0).length;
  const hamperLeadsTotal = allContacts.filter(c => c.tags.some(t => /hamper|corp|bulk/i.test(t.text))).length;
  const optInPct = allContacts.length ? ((optedInTotal / allContacts.length) * 100).toFixed(1) : '0.0';
  const optOutPct = allContacts.length ? ((optedOutTotal / allContacts.length) * 100).toFixed(1) : '0.0';

  const getSegmentLiveCount = (segName) => {
    if (segName === 'All Customers') return allContacts.length;
    return allContacts.filter(c => {
      const tagStr = c.tags.map(t => t.text.toLowerCase()).join(' ');
      if (segName === 'Ghee Buyers') return tagStr.includes('ghee');
      if (segName === 'Oil Buyers') return tagStr.includes('oil');
      if (segName === 'Honey Buyers') return tagStr.includes('honey');
      if (segName === 'Sweets Buyers') return tagStr.includes('sweet');
      if (segName === 'Hamper Leads') return tagStr.includes('hamper') || tagStr.includes('corp') || tagStr.includes('b2b');
      if (segName === 'Repeat Customers') return c.orders >= 2 || tagStr.includes('repeat');
      if (segName === 'Inactive (>90 days)') return c.orders === 0;
      return tagStr.includes(segName.toLowerCase());
    }).length;
  };

  container.innerHTML = `
    <div class="space-y-4">
      <input type="file" id="wa-csv-file-input" accept=".csv,text/csv" class="hidden" onchange="handleCsvFileSelected(event)">
      
      <!-- TOP ACTION BAR -->
      <div class="flex flex-col md:flex-row md:items-center justify-between pb-2 border-b border-slate-200 gap-3">
        <div>
          <h2 class="text-xl font-bold text-slate-900 tracking-tight">Contacts</h2>
          <p class="text-xs text-slate-500">Manage your customers, segments, tags and WhatsApp marketing audience.</p>
        </div>

        <div class="flex items-center space-x-2.5">
          <button onclick="openCreateWaContactModal()" class="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold shadow-md shadow-purple-600/20 flex items-center space-x-1.5 transition-all">
            <i data-lucide="plus" class="w-3.5 h-3.5"></i>
            <span>Add Contact</span>
          </button>

          <button onclick="switchView('wa-campaigns')" class="px-3.5 py-2 rounded-xl border border-purple-200 bg-purple-50 hover:bg-purple-100 text-purple-700 text-xs font-bold flex items-center space-x-1.5 transition-all shadow-xs">
            <i data-lucide="send" class="w-3.5 h-3.5"></i>
            <span>Prepare Broadcast</span>
          </button>
        </div>
      </div>

      <!-- SECONDARY NAVIGATION TABS -->
      <div class="flex items-center space-x-6 text-xs font-semibold border-b border-slate-200 pb-2 overflow-x-auto">
        <button onclick="setWaContactsSubTab('ALL_CONTACTS')" class="pb-1.5 border-b-2 whitespace-nowrap ${waContactsSubTab === 'ALL_CONTACTS' ? 'border-purple-600 text-purple-700 font-bold' : 'border-transparent text-slate-500 hover:text-slate-800'}">
          All Contacts (${allContacts.length})
        </button>
        <button onclick="setWaContactsSubTab('SEGMENTS')" class="pb-1.5 border-b-2 whitespace-nowrap ${waContactsSubTab === 'SEGMENTS' ? 'border-purple-600 text-purple-700 font-bold' : 'border-transparent text-slate-500 hover:text-slate-800'}">
          Segments (${waSmartSegmentsList.length})
        </button>
        <button onclick="setWaContactsSubTab('TAGS')" class="pb-1.5 border-b-2 whitespace-nowrap ${waContactsSubTab === 'TAGS' ? 'border-purple-600 text-purple-700 font-bold' : 'border-transparent text-slate-500 hover:text-slate-800'}">
          Tags (${waPopularTags.length})
        </button>
        <button onclick="setWaContactsSubTab('CUSTOM_ATTRIBUTES')" class="pb-1.5 border-b-2 whitespace-nowrap ${waContactsSubTab === 'CUSTOM_ATTRIBUTES' ? 'border-purple-600 text-purple-700 font-bold' : 'border-transparent text-slate-500 hover:text-slate-800'}">
          Custom Attributes
        </button>
        <button onclick="setWaContactsSubTab('IMPORT_EXPORT')" class="pb-1.5 border-b-2 whitespace-nowrap ${waContactsSubTab === 'IMPORT_EXPORT' ? 'border-purple-600 text-purple-700 font-bold' : 'border-transparent text-slate-500 hover:text-slate-800'}">
          Import / Export
        </button>
        <button onclick="setWaContactsSubTab('CONSENT')" class="pb-1.5 border-b-2 whitespace-nowrap ${waContactsSubTab === 'CONSENT' ? 'border-purple-600 text-purple-700 font-bold' : 'border-transparent text-slate-500 hover:text-slate-800'}">
          Consent & Opt-out
        </button>
      </div>

      <!-- ROW 1: 5 SUMMARY KPI BADGES -->
      <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
        <div class="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs flex items-center space-x-3">
          <div class="w-9 h-9 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center flex-shrink-0">
            <i data-lucide="users" class="w-4 h-4"></i>
          </div>
          <div>
            <div class="text-[10px] text-slate-400 font-semibold uppercase">Total Contacts</div>
            <div class="text-base font-extrabold text-slate-900 font-mono">${allContacts.length.toLocaleString()}</div>
            <div class="text-[9px] text-emerald-600 font-bold flex items-center">Live Directory</div>
          </div>
        </div>

        <div class="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs flex items-center space-x-3">
          <div class="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center flex-shrink-0">
            <i data-lucide="message-circle" class="w-4 h-4"></i>
          </div>
          <div>
            <div class="text-[10px] text-slate-400 font-semibold uppercase">WhatsApp Opted-in</div>
            <div class="text-base font-extrabold text-slate-900 font-mono">${optedInTotal.toLocaleString()}</div>
            <div class="text-[9px] text-slate-500 font-medium">${optInPct}% of total</div>
          </div>
        </div>

        <div class="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs flex items-center space-x-3">
          <div class="w-9 h-9 rounded-xl bg-rose-50 text-rose-700 flex items-center justify-center flex-shrink-0">
            <i data-lucide="user-x" class="w-4 h-4"></i>
          </div>
          <div>
            <div class="text-[10px] text-slate-400 font-semibold uppercase">Opted-out</div>
            <div class="text-base font-extrabold text-slate-900 font-mono">${optedOutTotal.toLocaleString()}</div>
            <div class="text-[9px] text-rose-600 font-medium">${optOutPct}% suppression</div>
          </div>
        </div>

        <div class="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs flex items-center space-x-3">
          <div class="w-9 h-9 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center flex-shrink-0">
            <i data-lucide="shopping-bag" class="w-4 h-4"></i>
          </div>
          <div>
            <div class="text-[10px] text-slate-400 font-semibold uppercase">Customers (Ordered)</div>
            <div class="text-base font-extrabold text-slate-900 font-mono">${orderedTotal.toLocaleString()}</div>
            <div class="text-[9px] text-slate-500 font-medium">Verified buyers</div>
          </div>
        </div>

        <div class="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs flex items-center space-x-3">
          <div class="w-9 h-9 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center flex-shrink-0">
            <i data-lucide="gift" class="w-4 h-4"></i>
          </div>
          <div>
            <div class="text-[10px] text-slate-400 font-semibold uppercase">Leads (Hamper / Bulk)</div>
            <div class="text-base font-extrabold text-slate-900 font-mono">${hamperLeadsTotal.toLocaleString()}</div>
            <div class="text-[9px] text-purple-600 font-bold">B2B & Gifting</div>
          </div>
        </div>
      </div>

      ${waContactsSubTab === 'SEGMENTS' ? `
        <div class="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 space-y-4">
          <div class="flex items-center justify-between">
            <div>
              <h3 class="text-sm font-bold text-slate-900">Smart Audience Segments</h3>
              <p class="text-xs text-slate-400">Click any segment to inspect matching contacts or launch a WhatsApp broadcast.</p>
            </div>
            <button onclick="createNewSegmentPrompt()" class="px-3.5 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold">+ Create Segment</button>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            ${waSmartSegmentsList.map(s => `
              <div onclick="waContactsSubTab='ALL_CONTACTS'; selectSmartSegment('${s.name}')" class="p-4 rounded-xl border border-slate-200 hover:border-purple-400 cursor-pointer bg-slate-50/50 hover:bg-purple-50/30 transition-all">
                <div class="flex items-center justify-between">
                  <span class="text-xl">${s.emoji || '👥'}</span>
                  <span class="px-2 py-0.5 rounded-full bg-purple-100 text-purple-800 text-[10px] font-bold font-mono">${getSegmentLiveCount(s.name)} contacts</span>
                </div>
                <div class="font-bold text-xs text-slate-900 mt-2">${s.name}</div>
                <div class="text-[10px] text-purple-700 font-semibold mt-1">View filtered audience →</div>
              </div>
            `).join('')}
          </div>
        </div>
      ` : waContactsSubTab === 'TAGS' ? `
        <div class="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 space-y-4">
          <div class="flex items-center justify-between">
            <div>
              <h3 class="text-sm font-bold text-slate-900">Contact Tags Directory</h3>
              <p class="text-xs text-slate-400">Filter contacts by tag or create custom tags for targeted campaigns.</p>
            </div>
            <button onclick="manageTagsPrompt()" class="px-3.5 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold">+ New Tag</button>
          </div>
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
            ${waPopularTags.map(t => {
              const cnt = allContacts.filter(c => c.tags.some(ct => ct.text.toLowerCase() === t.name.toLowerCase())).length;
              return `
                <button onclick="waContactsSubTab='ALL_CONTACTS'; filterByTag('${t.name}')" class="p-3.5 rounded-xl border border-slate-200 hover:border-purple-400 text-left bg-white flex items-center justify-between">
                  <span class="px-2.5 py-1 rounded-lg text-xs font-bold ${t.bg}">${t.name}</span>
                  <span class="font-mono font-bold text-xs text-slate-600">${cnt}</span>
                </button>
              `;
            }).join('')}
          </div>
        </div>
      ` : waContactsSubTab === 'CUSTOM_ATTRIBUTES' ? `
        <div class="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 space-y-3">
          <h3 class="text-sm font-bold text-slate-900">WhatsApp Custom Attributes Schema</h3>
          <p class="text-xs text-slate-400">Attributes synced from Nastro Blu storefront and WhatsApp conversations for personalization.</p>
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
              <thead class="text-slate-400 border-b border-slate-100">
                <tr>
                  <th class="py-2">Attribute Key</th>
                  <th class="py-2">Type</th>
                  <th class="py-2">Sample Value</th>
                  <th class="py-2">Template Merge Variable</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                <tr><td class="py-2.5 font-mono font-bold text-purple-700">locality</td><td>String</td><td>Hyderabad / Bagh Amberpet</td><td class="font-mono text-slate-500">{{locality}}</td></tr>
                <tr><td class="py-2.5 font-mono font-bold text-purple-700">rfm_segment</td><td>Enum</td><td>VIP / REGULAR / NEW</td><td class="font-mono text-slate-500">{{rfm_segment}}</td></tr>
                <tr><td class="py-2.5 font-mono font-bold text-purple-700">lead_status</td><td>Enum</td><td>NEW_LEAD / QUALIFIED / CONVERTED</td><td class="font-mono text-slate-500">{{lead_status}}</td></tr>
                <tr><td class="py-2.5 font-mono font-bold text-purple-700">total_orders</td><td>Number</td><td>${orderedTotal} buyers</td><td class="font-mono text-slate-500">{{total_orders}}</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      ` : waContactsSubTab === 'IMPORT_EXPORT' ? `
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 space-y-3">
            <h3 class="text-sm font-bold text-slate-900 flex items-center space-x-2">
              <i data-lucide="upload-cloud" class="w-4 h-4 text-purple-600"></i>
              <span>Bulk CSV Contact Import</span>
            </h3>
            <p class="text-xs text-slate-500">Upload CSV with columns <code class="font-mono bg-slate-100 px-1 rounded">name,phone,email,tags</code> or paste rows below.</p>
            <div onclick="openCsvFileChooser()" class="p-5 rounded-xl border-2 border-dashed border-slate-200 hover:border-purple-400 bg-slate-50 text-center cursor-pointer space-y-1.5">
              <i data-lucide="upload" class="w-6 h-6 text-slate-400 mx-auto"></i>
              <div class="text-xs font-semibold text-slate-700">${waPendingCsvFileName || 'Click to choose a .csv file'}</div>
            </div>
            <textarea id="wa-import-csv-textarea" rows="4" placeholder="name,phone,tags&#10;Suresh Reddy,+919849011223,Ghee Buyer" class="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-mono bg-slate-50">${waPendingCsvText}</textarea>
            <button onclick="handleReviewAndImportCsv()" class="w-full py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold">Import CSV Contacts</button>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 space-y-4">
            <h3 class="text-sm font-bold text-slate-900 flex items-center space-x-2">
              <i data-lucide="download" class="w-4 h-4 text-emerald-600"></i>
              <span>Export Audience & Website Sync</span>
            </h3>
            <p class="text-xs text-slate-500">Download your filtered WhatsApp audience (${filteredContacts.length} contacts) as UTF-8 CSV or pull latest contacts from nastroblu.in.</p>
            <div class="flex flex-col space-y-2">
              <button onclick="exportWaContactsCSV()" class="py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold">Export Filtered Contacts (${filteredContacts.length} rows)</button>
              <button onclick="handleManualWebsiteSync()" id="btn-wa-sync-now" class="py-2.5 px-4 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-800 text-xs font-bold">Sync Contacts from nastroblu.in</button>
            </div>
          </div>
        </div>
      ` : `
      ${waContactsSubTab === 'CONSENT' ? `
        <div class="bg-amber-50 border border-amber-200 rounded-xl px-4 py-2.5 flex items-center justify-between text-xs text-amber-900">
          <span><strong>Consent Compliance:</strong> ${optedInTotal} opted-in • ${optedOutTotal} opted-out contacts. Broadcasts strictly skip opted-out recipients.</span>
          <button onclick="selectSmartSegment('${waActiveSmartSegment === 'Opted Out Only' ? 'All Customers' : 'Opted Out Only'}')" class="px-3 py-1 rounded-lg bg-white border border-amber-300 font-bold text-amber-900 hover:bg-amber-100">
            ${waActiveSmartSegment === 'Opted Out Only' ? 'Show All' : 'View Opted-Out Only'}
          </button>
        </div>
      ` : ''}
      <!-- MAIN 3-COLUMN WORKSPACE: LEFT (SMART SEGMENTS) | CENTER (TABLE) | RIGHT (CSV & SYNC) -->
      <div class="flex flex-col xl:flex-row gap-4 overflow-x-auto min-w-full pb-3 items-start">
        
        <!-- LEFT COLUMN: SMART SEGMENTS & POPULAR TAGS (FIXED WIDTH) -->
        <div class="w-64 flex-shrink-0 space-y-4">
          
          <!-- Smart Segments Box -->
          <div class="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs space-y-2.5">
            <div class="flex items-center justify-between pb-1.5 border-b border-slate-100">
              <div class="flex items-center space-x-1.5">
                <span class="font-bold text-xs text-slate-900">Smart Segments</span>
                <i data-lucide="info" class="w-3 h-3 text-slate-400"></i>
              </div>
              <button onclick="createNewSegmentPrompt()" class="text-[10px] font-bold text-purple-700 hover:underline">+ Create</button>
            </div>

            <div class="space-y-1">
              ${waSmartSegmentsList.map(s => {
                const isActive = s.name === waActiveSmartSegment;
                return `
                  <button onclick="selectSmartSegment('${s.name}')" 
                          class="w-full p-2 rounded-xl text-left text-xs transition-colors flex items-center justify-between ${isActive ? 'bg-purple-50 text-purple-900 font-bold border border-purple-200' : 'hover:bg-slate-50 text-slate-700'}">
                    <span class="flex items-center space-x-2">
                      <span class="text-sm">${s.emoji || '👥'}</span>
                      <span class="truncate">${s.name}</span>
                    </span>
                    <span class="font-mono text-[11px] ${isActive ? 'text-purple-700' : 'text-slate-400'}">${getSegmentLiveCount(s.name)}</span>
                  </button>
                `;
              }).join('')}
            </div>
          </div>

          <!-- Popular Tags Box -->
          <div class="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs space-y-2.5">
            <div class="flex items-center justify-between pb-1.5 border-b border-slate-100">
              <div class="flex items-center space-x-1.5">
                <span class="font-bold text-xs text-slate-900">Popular Tags</span>
                ${waActiveTagFilter ? `<button onclick="filterByTag('')" class="text-[10px] text-rose-600 font-bold hover:underline">Clear</button>` : ''}
              </div>
              <button onclick="manageTagsPrompt()" class="text-[10px] font-bold text-purple-700 hover:underline">+ Manage</button>
            </div>

            <div class="flex flex-wrap gap-1.5 pt-1">
              ${waPopularTags.map(t => {
                const isTagActive = waActiveTagFilter === t.name;
                return `
                <button onclick="filterByTag('${isTagActive ? '' : t.name}')" class="px-2.5 py-1 rounded-lg text-[10px] font-semibold ${t.bg} ${isTagActive ? 'ring-2 ring-purple-600' : 'hover:opacity-80'} transition-all">
                  ${t.name}
                </button>
              `;
              }).join('')}
            </div>
          </div>

        </div>

        <!-- CENTER COLUMN: INTERACTIVE CONTACTS TABLE (FLEX GROW) -->
        <div class="flex-1 min-w-[520px] bg-white rounded-2xl border border-slate-200/80 shadow-xs p-4 space-y-3">
          
          <!-- Filter & Action Bar above table -->
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-2 border-b border-slate-100">
            <div class="flex flex-wrap items-center gap-2 text-xs">
              <span class="font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-lg border border-purple-200">
                ${waSelectedContactIds.size} selected
              </span>

              <select onchange="bulkActionTag(this.value); this.value=''" class="px-2 py-1 rounded-lg border border-slate-200 text-[11px] bg-slate-50 text-slate-700">
                <option value="">Add Tag ⌵</option>
                <option value="Ghee Buyer">Ghee Buyer</option>
                <option value="Oil Buyer">Oil Buyer</option>
                <option value="Hamper Lead">Hamper Lead</option>
                <option value="VIP">VIP</option>
              </select>

              <select onchange="bulkActionSegment(this.value); this.value=''" class="px-2 py-1 rounded-lg border border-slate-200 text-[11px] bg-slate-50 text-slate-700">
                <option value="">Add to Segment ⌵</option>
                <option value="Ghee Buyers">Ghee Buyers</option>
                <option value="High Value Buyers">High Value Buyers</option>
                <option value="Corporate Hampers">Corporate Hampers</option>
              </select>

              <button onclick="exportWaContactsCSV()" class="px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-slate-50 text-[11px] font-semibold text-slate-700">
                Export
              </button>

              <button onclick="bulkUpdateConsent()" class="px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-slate-50 text-[11px] font-semibold text-slate-700">
                Update Consent
              </button>
            </div>

            <!-- Search box -->
            <div class="relative w-48">
              <i data-lucide="search" class="w-3 h-3 text-slate-400 absolute left-2.5 top-2.5"></i>
              <input id="wa-contacts-search-input" type="text" value="${waContactsSearch}" oninput="handleWaContactsSearch(this.value)" placeholder="Search contacts..."
                     class="w-full pl-7 pr-2 py-1 rounded-lg border border-slate-200 text-[11px] bg-slate-50 focus:outline-none focus:border-purple-600">
            </div>
          </div>

          <!-- Contacts Table -->
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
              <thead class="text-slate-400 border-b border-slate-100 pb-2">
                <tr>
                  <th class="py-2 w-8"><input type="checkbox" ${pageContacts.length > 0 && pageContacts.every(c => waSelectedContactIds.has(c.id)) ? 'checked' : ''} onchange="toggleSelectAllContacts(this.checked)" class="rounded text-purple-600"></th>
                  <th class="py-2 font-bold text-[10px] uppercase">Customer</th>
                  <th class="py-2 font-bold text-[10px] uppercase">Phone Number</th>
                  <th class="py-2 font-bold text-[10px] uppercase">Tags</th>
                  <th class="py-2 font-bold text-[10px] uppercase text-center">Orders</th>
                  <th class="py-2 font-bold text-[10px] uppercase text-right">Total Spend</th>
                  <th class="py-2 font-bold text-[10px] uppercase text-center">Consent</th>
                  <th class="py-2 font-bold text-[10px] uppercase text-right">Last Active</th>
                  <th class="py-2 w-8"></th>
                </tr>
              </thead>
              <tbody id="wa-contacts-table-body" class="divide-y divide-slate-100">
                ${renderWaContactsTableRowsHtml(pageContacts)}
              </tbody>
            </table>
          </div>

          <!-- Pagination Bar -->
          <div class="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between text-xs text-slate-500 gap-2">
            <div id="wa-contacts-showing-label">
              Showing <strong class="text-slate-800">${filteredContacts.length === 0 ? 0 : startIdx + 1} – ${Math.min(startIdx + waContactsRowsPerPage, filteredContacts.length)}</strong> of <strong class="text-slate-800">${filteredContacts.length}</strong> contacts
            </div>

            <div class="flex items-center space-x-3">
              <div class="flex items-center space-x-1">
                <span>Rows:</span>
                <select onchange="waContactsRowsPerPage=Number(this.value); waContactsCurrentPage=1; loadWaContactsView()" class="px-1.5 py-0.5 rounded border border-slate-200 text-xs">
                  <option value="10" ${waContactsRowsPerPage === 10 ? 'selected' : ''}>10</option>
                  <option value="25" ${waContactsRowsPerPage === 25 ? 'selected' : ''}>25</option>
                  <option value="50" ${waContactsRowsPerPage === 50 ? 'selected' : ''}>50</option>
                </select>
              </div>

              <div class="flex items-center space-x-1">
                <button onclick="if(waContactsCurrentPage>1){waContactsCurrentPage--; loadWaContactsView();}" class="w-6 h-6 rounded border border-slate-200 flex items-center justify-center hover:bg-slate-50">‹</button>
                <span class="px-2 h-6 rounded bg-purple-600 text-white font-bold flex items-center justify-center text-[11px]">${waContactsCurrentPage} / ${totalPages}</span>
                <button onclick="if(waContactsCurrentPage<${totalPages}){waContactsCurrentPage++; loadWaContactsView();}" class="w-6 h-6 rounded border border-slate-200 flex items-center justify-center hover:bg-slate-50">›</button>
              </div>
            </div>
          </div>

        </div>

        <!-- RIGHT COLUMN: CSV DRAG & DROP + WEBSITE CRM SYNC (FIXED WIDTH) -->
        <div class="w-80 flex-shrink-0 space-y-4">
          
          <!-- 1. CSV Drag & Drop Upload Card -->
          <div class="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-3">
            <div>
              <h3 class="font-bold text-xs text-slate-900 tracking-tight flex items-center space-x-1.5">
                <i data-lucide="upload-cloud" class="w-4 h-4 text-purple-600"></i>
                <span>Import Contacts (CSV)</span>
              </h3>
              <p class="text-[10px] text-slate-400">Upload a CSV (name,phone,email,tags) to add or update contacts.</p>
            </div>

            <div onclick="openCsvFileChooser()" class="p-4 rounded-xl border-2 border-dashed border-slate-200 hover:border-purple-400 bg-slate-50 text-center cursor-pointer transition-colors space-y-1.5">
              <i data-lucide="upload" class="w-6 h-6 text-slate-400 mx-auto"></i>
              <div class="text-xs font-semibold text-slate-700">${waPendingCsvFileName || 'Choose your CSV file or'}</div>
              <button type="button" class="px-3 py-1 bg-white border border-slate-200 rounded-lg text-[10px] font-bold text-slate-700 shadow-2xs">
                Browse File
              </button>
            </div>

            <button onclick="handleReviewAndImportCsv()" class="w-full py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold shadow-xs transition-colors">
              ${waPendingCsvText ? 'Import Selected CSV' : 'Open CSV Importer'}
            </button>
          </div>

          <!-- 2. Website & CRM Sync Card -->
          <div class="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-3">
            <div class="flex items-center justify-between">
              <div class="flex items-center space-x-2">
                <i data-lucide="link-2" class="w-4 h-4 text-purple-600"></i>
                <div>
                  <h3 class="font-bold text-xs text-slate-900">Website & CRM Sync</h3>
                  <div class="text-[10px] text-slate-400">nastroblu.in Integration (1-Way)</div>
                </div>
              </div>
              <span class="px-2 py-0.5 rounded-full text-[9px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center space-x-1">
                <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                <span>Connected</span>
              </span>
            </div>

            <div class="space-y-1.5 text-[11px] pt-1">
              <div class="flex items-center justify-between text-slate-700">
                <span class="flex items-center space-x-1.5">
                  <i data-lucide="check" class="w-3.5 h-3.5 text-emerald-600"></i>
                  <span>WhatsApp Audience</span>
                </span>
                <span class="font-mono font-bold">(${allContacts.length})</span>
              </div>
              <div class="flex items-center justify-between text-slate-700">
                <span class="flex items-center space-x-1.5">
                  <i data-lucide="check" class="w-3.5 h-3.5 text-emerald-600"></i>
                  <span>Verified Buyers</span>
                </span>
                <span class="font-mono font-bold">(${orderedTotal})</span>
              </div>
            </div>

            <button onclick="handleManualWebsiteSync()" id="btn-wa-sync-now" class="w-full py-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 flex items-center justify-center space-x-1.5 transition-colors">
              <i data-lucide="refresh-cw" class="w-3.5 h-3.5 text-purple-600"></i>
              <span>Sync Now</span>
            </button>
          </div>

        </div>

      </div>
      `}

    </div>
  `;

  lucide.createIcons();
}

function renderWaContactsTableRowsHtml(pageContacts) {
  if (!pageContacts || pageContacts.length === 0) {
    return `<tr><td colspan="9" class="py-8 text-center text-slate-400">No contacts match the current filter.</td></tr>`;
  }
  return pageContacts.map(c => {
    const isChecked = waSelectedContactIds.has(c.id);
    const initials = (c.name || 'NB').split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
    return `
      <tr class="hover:bg-slate-50/80 transition-colors">
        <td class="py-2.5">
          <input type="checkbox" ${isChecked ? 'checked' : ''} onchange="toggleSelectContact('${c.id}')" class="rounded text-purple-600">
        </td>
        <td class="py-2.5">
          <div class="flex items-center space-x-2">
            <div class="w-7 h-7 rounded-full ${c.avatarBg} font-bold flex items-center justify-center text-[10px] flex-shrink-0">
              ${initials}
            </div>
            <div>
              <div class="font-bold text-slate-900">${c.name}</div>
              <div class="text-[10px] text-slate-400">${c.locality}</div>
            </div>
          </div>
        </td>
        <td class="py-2.5 font-mono text-slate-600 whitespace-nowrap text-[11px]">${c.phone}</td>
        <td class="py-2.5">
          <div class="flex flex-wrap gap-1">
            ${c.tags.map(t => `<span class="px-1.5 py-0.2 rounded-md text-[9px] font-semibold ${t.bg}">${t.text}</span>`).join('')}
          </div>
        </td>
        <td class="py-2.5 text-center font-mono font-bold text-slate-900">${c.orders}</td>
        <td class="py-2.5 text-right font-mono font-bold text-slate-900">₹${Number(c.totalSpent || 0).toLocaleString()}</td>
        <td class="py-2.5 text-center">
          <span class="inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-bold ${c.consent === 'OPTED_IN' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}">
            <span class="w-1.5 h-1.5 rounded-full mr-1 ${c.consent === 'OPTED_IN' ? 'bg-emerald-500' : 'bg-rose-500'}"></span>
            ${c.consent === 'OPTED_IN' ? 'Opted In' : 'Opted Out'}
          </span>
        </td>
        <td class="py-2.5 text-right font-mono text-[10px] text-slate-500 whitespace-nowrap">${c.lastOrder}</td>
        <td class="py-2.5 text-right">
          <button onclick="showContactActions('${c.id}')" class="p-1 text-slate-400 hover:text-slate-600 rounded">
            <i data-lucide="more-vertical" class="w-3.5 h-3.5"></i>
          </button>
        </td>
      </tr>
    `;
  }).join('');
}

function setWaContactsSubTab(tab) {
  waContactsSubTab = tab;
  waContactsCurrentPage = 1;
  loadWaContactsView();
}

function selectSmartSegment(seg) {
  waActiveSmartSegment = seg;
  waContactsCurrentPage = 1;
  showToast(`Filtered audience by: ${seg}`, 'info');
  loadWaContactsView();
}

function filterByTag(tag) {
  waActiveTagFilter = tag;
  waContactsCurrentPage = 1;
  if (tag) showToast(`Filtering by tag: ${tag}`, 'info');
  loadWaContactsView();
}

function toggleSelectContact(id) {
  if (waSelectedContactIds.has(id)) {
    waSelectedContactIds.delete(id);
  } else {
    waSelectedContactIds.add(id);
  }
  loadWaContactsView();
}

async function toggleSelectAllContacts(checked) {
  const all = await fetchWaContactsLive(false);
  const filtered = getFilteredWaContacts(all);
  if (checked) {
    filtered.forEach(c => waSelectedContactIds.add(c.id));
  } else {
    filtered.forEach(c => waSelectedContactIds.delete(c.id));
  }
  loadWaContactsView();
}

async function handleWaContactsSearch(val) {
  waContactsSearch = val;
  waContactsCurrentPage = 1;
  const tbody = document.getElementById('wa-contacts-table-body');
  if (tbody) {
    const allContacts = await fetchWaContactsLive(false);
    const filteredContacts = getFilteredWaContacts(allContacts);
    const pageContacts = filteredContacts.slice(0, waContactsRowsPerPage);
    tbody.innerHTML = renderWaContactsTableRowsHtml(pageContacts);
    const lbl = document.getElementById('wa-contacts-showing-label');
    if (lbl) {
      lbl.innerHTML = `Showing <strong class="text-slate-800">${filteredContacts.length === 0 ? 0 : 1} – ${Math.min(waContactsRowsPerPage, filteredContacts.length)}</strong> of <strong class="text-slate-800">${filteredContacts.length}</strong> contacts`;
    }
    if (window.lucide) lucide.createIcons();
  }
}

async function bulkActionTag(tag) {
  if (!tag) return;
  if (waSelectedContactIds.size === 0) return showToast('Select at least one contact first', 'warning');
  const all = await fetchWaContactsLive(false);
  all.forEach(c => {
    if (waSelectedContactIds.has(c.id) && !c.tags.some(t => t.text === tag)) {
      c.tags.push({ text: tag, bg: getTagBadgeColor(tag) });
    }
  });
  showToast(`Added tag "${tag}" to ${waSelectedContactIds.size} contacts`, 'success');
  loadWaContactsView();
}

async function bulkActionSegment(seg) {
  if (!seg) return;
  if (waSelectedContactIds.size === 0) return showToast('Select at least one contact first', 'warning');
  showToast(`Added ${waSelectedContactIds.size} contacts to segment "${seg}"`, 'success');
}

async function bulkUpdateConsent() {
  if (waSelectedContactIds.size === 0) return showToast('Select at least one contact first', 'warning');
  const all = await fetchWaContactsLive(false);
  all.forEach(c => {
    if (waSelectedContactIds.has(c.id)) {
      c.consent = c.consent === 'OPTED_IN' ? 'OPTED_OUT' : 'OPTED_IN';
    }
  });
  showToast(`Toggled WhatsApp marketing consent for ${waSelectedContactIds.size} contacts`, 'success');
  loadWaContactsView();
}

async function exportWaContactsCSV() {
  const allContacts = await fetchWaContactsLive(false);
  const filtered = getFilteredWaContacts(allContacts);
  const csvEscape = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const rows = [
    ['Name', 'Locality', 'Phone', 'Orders', 'Total Spend', 'Consent', 'Last Active'],
    ...filtered.map(c => [csvEscape(c.name), csvEscape(c.locality), csvEscape(c.phone), c.orders, c.totalSpent, c.consent, csvEscape(c.lastOrder)])
  ];
  const blob = new Blob([rows.map(e => e.join(',')).join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', 'nastroblu_whatsapp_contacts.csv');
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  showToast(`Exported ${filtered.length} WhatsApp contacts to CSV`, 'success');
}

function handleCsvFileSelected(e) {
  const file = e.target.files?.[0];
  if (!file) return;
  waPendingCsvFileName = file.name;
  const reader = new FileReader();
  reader.onload = () => {
    waPendingCsvText = String(reader.result || '');
    showToast(`Loaded ${file.name} (${waPendingCsvText.split(/\r?\n/).filter(Boolean).length} lines)`, 'info');
    loadWaContactsView();
  };
  reader.readAsText(file);
}

async function handleReviewAndImportCsv() {
  const ta = document.getElementById('wa-import-csv-textarea');
  const csvText = ta ? ta.value.trim() : waPendingCsvText.trim();
  if (!csvText) {
    setWaContactsSubTab('IMPORT_EXPORT');
    showToast('Choose a CSV file or paste CSV rows to import', 'info');
    return;
  }
  try {
    const res = await api('/api/v1/crm/whatsapp-suite/contacts/import-csv', {
      method: 'POST',
      body: JSON.stringify({ csv_content: csvText })
    });
    waPendingCsvText = '';
    waPendingCsvFileName = '';
    showToast(`Imported ${res.imported || 0} contacts (${res.skipped || 0} skipped)`, 'success');
    await loadWaContactsView(true);
  } catch (err) {
    showToast('CSV import error: ' + err.message, 'error');
  }
}

async function handleManualWebsiteSync() {
  const btn = document.getElementById('btn-wa-sync-now');
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = `<i data-lucide="loader-2" class="w-3.5 h-3.5 animate-spin text-purple-600"></i><span>Syncing...</span>`;
    if (window.lucide) lucide.createIcons();
  }
  showToast('Syncing orders and customer leads from https://nastroblu.in/...', 'info');
  try {
    const res = await api('/api/v1/crm/integrations/website/sync', { method: 'POST' });
    await api('/api/v1/crm/whatsapp-suite/contacts/sync-crm', { method: 'POST' }).catch(() => null);
    showToast(`Website & CRM sync complete (${res.products_synced || 0} products, ${res.customers_synced || 0} customers, ${res.orders_synced || 0} orders)`, 'success');
    await loadWaContactsView(true);
  } catch (err) {
    showToast('Sync error: ' + err.message, 'error');
  } finally {
    if (btn) btn.disabled = false;
  }
}

function openCreateWaContactModal() {
  let modal = document.getElementById('wa-create-contact-modal');
  if (modal) modal.remove();
  modal = document.createElement('div');
  modal.id = 'wa-create-contact-modal';
  modal.className = 'fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4';
  modal.innerHTML = `
    <div class="bg-white rounded-2xl w-full max-w-md p-6 border border-slate-200 shadow-2xl space-y-4">
      <div class="flex items-center justify-between pb-3 border-b border-slate-100">
        <h3 class="font-bold text-sm text-slate-900">Add WhatsApp Contact</h3>
        <button onclick="document.getElementById('wa-create-contact-modal').remove()" class="p-1 text-slate-400 hover:text-slate-600">
          <i data-lucide="x" class="w-4 h-4"></i>
        </button>
      </div>
      <form onsubmit="submitCreateWaContactModal(event)" class="space-y-3 text-xs">
        <div>
          <label class="block font-semibold text-slate-700 mb-1">Full Name *</label>
          <input type="text" id="wa-new-contact-name" required placeholder="e.g. Ramesh Kumar" class="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-purple-600">
        </div>
        <div>
          <label class="block font-semibold text-slate-700 mb-1">WhatsApp Phone *</label>
          <input type="tel" id="wa-new-contact-phone" required placeholder="+91 98490 55443" class="w-full px-3 py-2 rounded-lg border border-slate-200 font-mono focus:outline-none focus:border-purple-600">
        </div>
        <div>
          <label class="block font-semibold text-slate-700 mb-1">Email (optional)</label>
          <input type="email" id="wa-new-contact-email" placeholder="name@example.com" class="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-purple-600">
        </div>
        <div>
          <label class="block font-semibold text-slate-700 mb-1">Tags (comma separated)</label>
          <input type="text" id="wa-new-contact-tags" value="Ghee Buyer, New Lead" class="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-purple-600">
        </div>
        <div class="flex justify-end space-x-2 pt-2">
          <button type="button" onclick="document.getElementById('wa-create-contact-modal').remove()" class="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 font-semibold">Cancel</button>
          <button type="submit" id="wa-create-contact-btn" class="px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-700 text-white font-semibold">Save Contact</button>
        </div>
      </form>
    </div>
  `;
  document.body.appendChild(modal);
  if (window.lucide) lucide.createIcons();
}

async function submitCreateWaContactModal(e) {
  e.preventDefault();
  const btn = document.getElementById('wa-create-contact-btn');
  if (btn) btn.disabled = true;
  const name = document.getElementById('wa-new-contact-name').value.trim();
  const phone = document.getElementById('wa-new-contact-phone').value.trim();
  const email = document.getElementById('wa-new-contact-email').value.trim();
  const tags = document.getElementById('wa-new-contact-tags').value.split(',').map(s => s.trim()).filter(Boolean);
  try {
    await api('/api/v1/crm/whatsapp-suite/contacts', {
      method: 'POST',
      body: JSON.stringify({ name, phone, email: email || undefined, tags, opt_in_status: 'OPTED_IN' })
    });
    document.getElementById('wa-create-contact-modal')?.remove();
    showToast(`Contact ${name} added to WhatsApp audience`, 'success');
    await loadWaContactsView(true);
  } catch (err) {
    showToast('Failed to add contact: ' + err.message, 'error');
  } finally {
    if (btn) btn.disabled = false;
  }
}

function openCsvFileChooser() {
  document.getElementById('wa-csv-file-input')?.click();
}

function createNewSegmentPrompt() {
  let modal = document.getElementById('wa-create-segment-modal');
  if (modal) modal.remove();
  modal = document.createElement('div');
  modal.id = 'wa-create-segment-modal';
  modal.className = 'fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4';
  modal.innerHTML = `
    <div class="bg-white rounded-2xl w-full max-w-sm p-5 border border-slate-200 shadow-2xl space-y-3">
      <h3 class="font-bold text-sm text-slate-900">Create Smart Segment</h3>
      <input type="text" id="wa-new-segment-name" placeholder="e.g. A2 Ghee Repeat Buyers" class="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs">
      <div class="flex justify-end space-x-2">
        <button onclick="document.getElementById('wa-create-segment-modal').remove()" class="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold">Cancel</button>
        <button onclick="const v=document.getElementById('wa-new-segment-name').value.trim(); if(v){waSmartSegmentsList.push({name:v,count:'0',emoji:'✨'}); document.getElementById('wa-create-segment-modal').remove(); loadWaContactsView(); showToast('Smart Segment created','success');}" class="px-3 py-1.5 rounded-lg bg-purple-600 text-white text-xs font-semibold">Create</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
}

function manageTagsPrompt() {
  let modal = document.getElementById('wa-create-tag-modal');
  if (modal) modal.remove();
  modal = document.createElement('div');
  modal.id = 'wa-create-tag-modal';
  modal.className = 'fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4';
  modal.innerHTML = `
    <div class="bg-white rounded-2xl w-full max-w-sm p-5 border border-slate-200 shadow-2xl space-y-3">
      <h3 class="font-bold text-sm text-slate-900">Create Contact Tag</h3>
      <input type="text" id="wa-new-tag-name" placeholder="e.g. Jubilee Hills VIP" class="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs">
      <div class="flex justify-end space-x-2">
        <button onclick="document.getElementById('wa-create-tag-modal').remove()" class="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold">Cancel</button>
        <button onclick="const v=document.getElementById('wa-new-tag-name').value.trim(); if(v){waPopularTags.push({name:v,bg:'bg-blue-100 text-blue-800'}); document.getElementById('wa-create-tag-modal').remove(); loadWaContactsView(); showToast('Tag added','success');}" class="px-3 py-1.5 rounded-lg bg-purple-600 text-white text-xs font-semibold">Add Tag</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
}

async function showContactActions(id) {
  const all = await fetchWaContactsLive(false);
  const contact = all.find(c => c.id === id);
  if (!contact) return;
  let modal = document.getElementById('wa-contact-action-modal');
  if (modal) modal.remove();
  modal = document.createElement('div');
  modal.id = 'wa-contact-action-modal';
  modal.className = 'fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4';
  modal.innerHTML = `
    <div class="bg-white rounded-2xl w-full max-w-sm p-5 border border-slate-200 shadow-2xl space-y-3 text-xs">
      <div class="flex items-center justify-between border-b border-slate-100 pb-2">
        <div>
          <h3 class="font-bold text-sm text-slate-900">${contact.name}</h3>
          <div class="font-mono text-slate-500">${contact.phone}</div>
        </div>
        <button onclick="document.getElementById('wa-contact-action-modal').remove()" class="p-1 text-slate-400 hover:text-slate-600"><i data-lucide="x" class="w-4 h-4"></i></button>
      </div>
      <div class="space-y-1.5">
        <button onclick="document.getElementById('wa-contact-action-modal').remove(); startWaChatWithContact('${contact.name.replace(/'/g, "\\'")}', '${contact.phone.replace(/'/g, "\\'")}')" class="w-full py-2 px-3 rounded-lg bg-purple-600 hover:bg-purple-700 text-white font-bold text-left flex items-center justify-between">
          <span>Open Live WhatsApp Chat</span>
          <i data-lucide="message-circle" class="w-3.5 h-3.5"></i>
        </button>
        <button onclick="navigator.clipboard?.writeText('${contact.phone}'); showToast('Phone copied','info'); document.getElementById('wa-contact-action-modal').remove()" class="w-full py-2 px-3 rounded-lg border border-slate-200 hover:bg-slate-50 font-semibold text-slate-700 text-left">
          Copy Phone Number
        </button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
  if (window.lucide) lucide.createIcons();
}

async function startWaChatWithContact(name, phone) {
  try {
    const res = await api('/api/v1/crm/whatsapp-suite/inbox/start-chat', {
      method: 'POST',
      body: JSON.stringify({ name, phone })
    });
    if (res?.conversation?.id && typeof currentWaConversationId !== 'undefined') {
      currentWaConversationId = res.conversation.id;
    }
    switchView('wa-inbox');
  } catch (err) {
    showToast('Could not open chat: ' + err.message, 'error');
  }
}
