// WhatsApp Campaign Manager & Interactive Product Carousel Editor (AiSensy & Nastro Blu Mockup 4 Exact Match)

let waCampSubNav = 'Templates'; // 'Campaign Agent', 'Broadcasts', 'Templates', 'Journeys', 'Reports'
let waActiveTemplateId = null;
let waActiveCarouselCardIdx = 0;
let waCampaignsCache = [];
let waTemplatesCache = [];
let waSegmentsCache = [];
let waSelectedSegmentId = '';
let waTemplateSearchQuery = '';

let waTemplateFormState = {
  header: 'Nastro Blu Kitchen Essentials',
  body: 'Namaste {{customer_name}}! 🌿\nDiscover traditional food essentials for your everyday kitchen with Nastro Blu.',
  cards: [
    {
      id: 'c_1',
      title: 'Bilona A2 Desi Cow Ghee',
      subtitle: 'Traditionally churned, rich & nutritious.',
      price: 'From ₹949',
      unit: 'Multiple sizes',
      image: '/assets/brand/Bilona%20A2%20Desi%20Cow%20Ghee.jpeg',
      button: 'Shop Now'
    },
    {
      id: 'c_2',
      title: 'Cold-Pressed Oils',
      subtitle: 'Wood-pressed • Pure • Unrefined',
      price: 'From ₹499',
      unit: '1 L / 5 L',
      image: '/assets/brand/Cold%20Pressed%20Oils.jpeg',
      button: 'Shop Now'
    },
    {
      id: 'c_3',
      title: 'Forest Raw Honey',
      subtitle: '100% Natural • Unprocessed',
      price: 'From ₹899',
      unit: '500 g / 1 kg',
      image: '/assets/brand/All%20products%20flyer.jpg',
      button: 'Shop Now'
    },
    {
      id: 'c_4',
      title: 'Corporate Hampers',
      subtitle: 'Curated gift boxes for every occasion',
      price: 'From ₹1,499',
      unit: 'Customizable',
      image: '/assets/brand/Bulk%20order.jpg',
      button: 'Shop Now'
    }
  ]
};

const waDefaultTemplatesFallback = [
  {
    id: 'tmpl_kitchen_essentials',
    name: 'Nastro Blu Kitchen Essentials',
    category: 'MARKETING',
    status: 'APPROVED',
    header_type: 'TEXT',
    header_content: 'Nastro Blu Kitchen Essentials',
    body_text: 'Namaste {{1}}! Discover traditional food essentials for your everyday kitchen with Nastro Blu.',
    image: '/assets/brand/All%20products%20flyer.jpg'
  }
];

function getTemplateThumb(name = '') {
  const n = name.toLowerCase();
  if (n.includes('ghee')) return '/assets/brand/Bilona%20A2%20Desi%20Cow%20Ghee.jpeg';
  if (n.includes('oil')) return '/assets/brand/Cold%20Pressed%20Oils.jpeg';
  if (n.includes('hamper') || n.includes('festive')) return '/assets/brand/Bulk%20order.jpg';
  return '/assets/brand/All%20products%20flyer.jpg';
}

async function loadWaCampaignsView() {
  const container = document.getElementById('view-content');
  if (!container) return;

  try {
    const [tplRes, campRes, segRes] = await Promise.all([
      api('/api/v1/crm/whatsapp-suite/templates'),
      api('/api/v1/crm/whatsapp-suite/campaigns'),
      api('/api/v1/crm/whatsapp-suite/segments')
    ]);
    waTemplatesCache = (tplRes.templates && tplRes.templates.length > 0) ? tplRes.templates : waDefaultTemplatesFallback;
    waCampaignsCache = campRes.campaigns || [];
    waSegmentsCache = segRes.segments || [];
  } catch (err) {
    console.warn('Failed to fetch campaigns/templates:', err);
    if (waTemplatesCache.length === 0) waTemplatesCache = waDefaultTemplatesFallback;
  }

  if (!waActiveTemplateId || !waTemplatesCache.some(t => t.id === waActiveTemplateId)) {
    const firstApproved = waTemplatesCache.find(t => t.status === 'APPROVED') || waTemplatesCache[0];
    if (firstApproved) {
      waActiveTemplateId = firstApproved.id;
      waTemplateFormState.header = firstApproved.header_content || firstApproved.name;
      waTemplateFormState.body = firstApproved.body_text || waTemplateFormState.body;
    }
  }

  const activeTmpl = waTemplatesCache.find(t => t.id === waActiveTemplateId) || waTemplatesCache[0];
  const filteredTemplates = waTemplatesCache.filter(t =>
    !waTemplateSearchQuery || t.name.toLowerCase().includes(waTemplateSearchQuery.toLowerCase())
  );

  // Aggregate real campaign metrics from DB
  const totalSent = waCampaignsCache.reduce((s, c) => s + Number(c.sent_count || 0), 0);
  const totalDelivered = waCampaignsCache.reduce((s, c) => s + Number(c.delivered_count || 0), 0);
  const totalRead = waCampaignsCache.reduce((s, c) => s + Number(c.read_count || 0), 0);
  const totalReplied = waCampaignsCache.reduce((s, c) => s + Number(c.replied_count || 0), 0);
  const totalRecipients = waCampaignsCache.reduce((s, c) => s + Number(c.total_recipients || 0), 0);
  const totalCostInr = waCampaignsCache.reduce((s, c) => s + Number(c.total_cost_inr || 0), 0);
  const totalFailed = Math.max(0, totalSent - totalDelivered);

  const deliveryRatePct = totalSent > 0 ? ((totalDelivered / totalSent) * 100).toFixed(1) : '0.0';
  const readRatePct = totalDelivered > 0 ? ((totalRead / totalDelivered) * 100).toFixed(1) : '0.0';
  const replyRatePct = totalDelivered > 0 ? ((totalReplied / totalDelivered) * 100).toFixed(1) : '0.0';

  const latestCamp = waCampaignsCache[0] || null;
  const selectedSeg = waSegmentsCache.find(s => s.id === waSelectedSegmentId) || null;
  const selectedSegCount = selectedSeg
    ? selectedSeg.contact_count
    : waSegmentsCache.reduce((max, s) => Math.max(max, Number(s.contact_count || 0)), 0);

  container.innerHTML = `
    <div class="space-y-4">
      
      <!-- TOP HEADER BAR -->
      <div class="flex flex-col md:flex-row md:items-center justify-between pb-2 border-b border-slate-200 gap-3">
        <div>
          <h2 class="text-xl font-bold text-slate-900 tracking-tight">Campaigns</h2>
          <p class="text-xs text-slate-500">Create, manage and track WhatsApp marketing campaigns for Nastro Blu.</p>
        </div>

        <div class="flex items-center space-x-2.5">
          <button onclick="handleLaunchCampaignClick()" class="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold shadow-md shadow-purple-600/20 flex items-center space-x-1.5 transition-all">
            <i data-lucide="plus" class="w-3.5 h-3.5"></i>
            <span>Create & Launch</span>
          </button>

          <button onclick="syncCampaignTemplatesFromMeta()" class="px-3.5 py-2 rounded-xl border border-purple-200 bg-purple-50 hover:bg-purple-100 text-purple-700 text-xs font-bold flex items-center space-x-1.5 transition-all shadow-xs">
            <i data-lucide="refresh-cw" class="w-3.5 h-3.5"></i>
            <span>Sync Meta Templates</span>
          </button>
        </div>
      </div>

      <!-- SECONDARY NAVIGATION TABS -->
      <div class="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-2">
        <div class="flex items-center space-x-6 text-xs font-semibold">
          <button onclick="setWaCampaignSubNav('Broadcasts')" class="pb-1.5 border-b-2 flex items-center space-x-1.5 ${waCampSubNav === 'Broadcasts' ? 'border-purple-600 text-purple-700 font-bold' : 'border-transparent text-slate-500 hover:text-slate-800'}">
            <i data-lucide="radio" class="w-3.5 h-3.5"></i>
            <span>Broadcasts (${waCampaignsCache.length})</span>
          </button>
          <button onclick="setWaCampaignSubNav('Templates')" class="pb-1.5 border-b-2 flex items-center space-x-1.5 ${waCampSubNav === 'Templates' ? 'border-purple-600 text-purple-700 font-bold' : 'border-transparent text-slate-500 hover:text-slate-800'}">
            <i data-lucide="layout-grid" class="w-3.5 h-3.5"></i>
            <span>Templates (${waTemplatesCache.length})</span>
          </button>
          <button onclick="setWaCampaignSubNav('Reports')" class="pb-1.5 border-b-2 flex items-center space-x-1.5 ${waCampSubNav === 'Reports' ? 'border-purple-600 text-purple-700 font-bold' : 'border-transparent text-slate-500 hover:text-slate-800'}">
            <i data-lucide="bar-chart-2" class="w-3.5 h-3.5"></i>
            <span>Reports</span>
          </button>
        </div>

        <!-- TOP RIGHT LIVE STATS STRIP -->
        <div class="flex items-center space-x-4 text-xs">
          <div class="flex items-center space-x-1.5">
            <i data-lucide="send" class="w-3.5 h-3.5 text-purple-600"></i>
            <div>
              <span class="font-mono font-bold text-slate-900">${totalSent.toLocaleString('en-IN')}</span>
              <span class="text-[10px] text-slate-400 block -mt-1">Messages Sent</span>
            </div>
          </div>

          <div class="flex items-center space-x-1.5">
            <i data-lucide="check" class="w-3.5 h-3.5 text-emerald-600"></i>
            <div>
              <span class="font-mono font-bold text-slate-900">${totalDelivered.toLocaleString('en-IN')}</span>
              <span class="text-[10px] text-slate-400 block -mt-1">Delivered (${deliveryRatePct}%)</span>
            </div>
          </div>

          <div class="flex items-center space-x-1.5">
            <i data-lucide="eye" class="w-3.5 h-3.5 text-purple-600"></i>
            <div>
              <span class="font-mono font-bold text-slate-900">${totalRead.toLocaleString('en-IN')}</span>
              <span class="text-[10px] text-slate-400 block -mt-1">Read (${readRatePct}%)</span>
            </div>
          </div>

          <div class="flex items-center space-x-1.5">
            <i data-lucide="corner-up-left" class="w-3.5 h-3.5 text-purple-600"></i>
            <div>
              <span class="font-mono font-bold text-slate-900">${totalReplied.toLocaleString('en-IN')}</span>
              <span class="text-[10px] text-slate-400 block -mt-1">Replied (${replyRatePct}%)</span>
            </div>
          </div>

          <div class="flex items-center space-x-1.5 pl-2 border-l border-slate-200">
            <span class="text-sm font-bold text-purple-700">₹</span>
            <div>
              <span class="font-mono font-bold text-purple-700">₹${totalCostInr.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              <span class="text-[10px] text-slate-400 block -mt-1">Messaging Spend</span>
            </div>
          </div>
        </div>
      </div>

      ${waCampSubNav === 'Reports' ? `
        <div class="space-y-4">
          <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div class="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs">
              <div class="text-[11px] font-bold text-slate-400 uppercase">Total Campaigns</div>
              <div class="text-2xl font-black text-slate-900 mt-1 font-mono">${waCampaignsCache.length}</div>
              <div class="text-[10px] text-purple-600 font-semibold mt-1">Completed & Scheduled</div>
            </div>
            <div class="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs">
              <div class="text-[11px] font-bold text-slate-400 uppercase">Delivery Rate</div>
              <div class="text-2xl font-black text-emerald-600 mt-1 font-mono">${deliveryRatePct}%</div>
              <div class="text-[10px] text-slate-500 mt-1">${totalDelivered.toLocaleString('en-IN')} / ${totalSent.toLocaleString('en-IN')} sent</div>
            </div>
            <div class="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs">
              <div class="text-[11px] font-bold text-slate-400 uppercase">Customer Engagement</div>
              <div class="text-2xl font-black text-blue-600 mt-1 font-mono">${readRatePct}% Read</div>
              <div class="text-[10px] text-slate-500 mt-1">${totalReplied.toLocaleString('en-IN')} direct replies (${replyRatePct}%)</div>
            </div>
            <div class="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs">
              <div class="text-[11px] font-bold text-slate-400 uppercase">Total Meta Messaging Spend</div>
              <div class="text-2xl font-black text-purple-700 mt-1 font-mono">₹${totalCostInr.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
              <div class="text-[10px] text-slate-500 mt-1">₹0.7846 avg per conversation</div>
            </div>
          </div>

          <div class="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs space-y-3">
            <div class="flex items-center justify-between">
              <div>
                <h3 class="font-bold text-sm text-slate-900">Campaign ROI & Funnel Analytics</h3>
                <p class="text-xs text-slate-400">Per-campaign delivery, read rate, reply attribution & spend breakdown</p>
              </div>
              <button onclick="setWaCampaignSubNav('Broadcasts')" class="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-700">
                Manage Broadcasts
              </button>
            </div>
            <div class="overflow-x-auto">
              <table class="w-full text-left text-xs">
                <thead class="text-slate-400 border-b border-slate-100">
                  <tr>
                    <th class="py-2.5">Campaign</th>
                    <th class="py-2.5 text-center">Sent</th>
                    <th class="py-2.5 text-center">Delivered</th>
                    <th class="py-2.5 text-center">Read</th>
                    <th class="py-2.5 text-center">Replied</th>
                    <th class="py-2.5 text-right">Meta Spend</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                  ${waCampaignsCache.length === 0 ? `
                    <tr><td colspan="6" class="py-8 text-center text-slate-400">Launch a broadcast to populate analytics reports.</td></tr>
                  ` : waCampaignsCache.map(c => `
                    <tr class="hover:bg-slate-50">
                      <td class="py-3 font-bold text-slate-900">${c.name} <span class="ml-1 text-[10px] font-mono text-slate-400">(${c.status})</span></td>
                      <td class="py-3 text-center font-mono">${c.sent_count || 0}</td>
                      <td class="py-3 text-center font-mono text-emerald-700">${c.delivered_count || 0} (${c.delivery_rate || '0%'})</td>
                      <td class="py-3 text-center font-mono text-blue-700">${c.read_count || 0} (${c.read_rate || '0%'})</td>
                      <td class="py-3 text-center font-mono text-purple-700">${c.replied_count || 0} (${c.reply_rate || '0%'})</td>
                      <td class="py-3 text-right font-mono font-bold text-slate-900">₹${Number(c.total_cost_inr || 0).toFixed(2)}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ` : waCampSubNav === 'Broadcasts' ? `
        <div class="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs space-y-3">
          <div class="flex items-center justify-between">
            <h3 class="font-bold text-sm text-slate-900">Dispatched & Scheduled Broadcasts</h3>
            <button onclick="setWaCampaignSubNav('Templates')" class="px-3 py-1.5 rounded-lg bg-purple-50 text-purple-700 text-xs font-bold hover:bg-purple-100">
              Open Campaign Builder
            </button>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
              <thead class="text-slate-400 border-b border-slate-100">
                <tr>
                  <th class="py-2.5">Campaign Name</th>
                  <th class="py-2.5">Template</th>
                  <th class="py-2.5">Segment</th>
                  <th class="py-2.5 text-center">Recipients</th>
                  <th class="py-2.5 text-center">Delivered</th>
                  <th class="py-2.5 text-center">Read</th>
                  <th class="py-2.5 text-center">Status</th>
                  <th class="py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                ${waCampaignsCache.length === 0 ? `
                  <tr><td colspan="8" class="py-8 text-center text-slate-400">No campaigns created yet. Switch to Templates to build and launch one.</td></tr>
                ` : waCampaignsCache.map(c => `
                  <tr class="hover:bg-slate-50">
                    <td class="py-3 font-bold text-slate-900">${c.name}</td>
                    <td class="py-3 font-mono text-slate-600">${c.template_name || '-'}</td>
                    <td class="py-3 text-slate-600">${c.segment_name || 'All Opted-In'}</td>
                    <td class="py-3 text-center font-mono">${c.total_recipients || 0}</td>
                    <td class="py-3 text-center font-mono text-emerald-700">${c.delivered_count || 0} (${c.delivery_rate || '0%'})</td>
                    <td class="py-3 text-center font-mono text-blue-700">${c.read_count || 0} (${c.read_rate || '0%'})</td>
                    <td class="py-3 text-center"><span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${c.status === 'COMPLETED' ? 'bg-emerald-50 text-emerald-700' : c.status === 'FAILED' ? 'bg-rose-50 text-rose-700' : 'bg-amber-50 text-amber-700'}">${c.status}</span></td>
                    <td class="py-3 text-right">
                      ${c.status === 'DRAFT' || c.status === 'SCHEDULED' ? `<button onclick="launchExistingCampaign('${c.id}')" class="px-2.5 py-1 rounded bg-purple-600 text-white text-[11px] font-bold hover:bg-purple-700">Launch</button>` : `<span class="text-slate-400 font-mono">₹${Number(c.total_cost_inr || 0).toFixed(2)}</span>`}
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      ` : `
      <!-- MAIN 4-COLUMN CAROUSEL WORKSPACE -->
      <div class="flex flex-col xl:flex-row gap-3.5 items-start overflow-x-auto min-w-full pb-3">
        
        <!-- PANE 1: META TEMPLATES LIST -->
        <div class="w-64 flex-shrink-0 bg-white rounded-2xl p-3 border border-slate-200/80 shadow-xs space-y-2.5">
          <div class="flex items-center justify-between">
            <span class="font-bold text-xs text-slate-900">Templates (${waTemplatesCache.length})</span>
            <button onclick="switchView('wa-templates')" title="Manage & Submit Templates" class="text-slate-400 hover:text-slate-600"><i data-lucide="plus" class="w-3.5 h-3.5"></i></button>
          </div>

          <div class="relative">
            <i data-lucide="search" class="w-3 h-3 text-slate-400 absolute left-2 top-2"></i>
            <input type="text" value="${waTemplateSearchQuery}" oninput="handleWaTemplateSearch(this.value)" placeholder="Search templates..." class="w-full pl-6 pr-2 py-1 rounded-lg border border-slate-200 text-[10px] bg-slate-50 focus:outline-none">
          </div>

          <div class="space-y-1.5 pt-1 max-h-[580px] overflow-y-auto">
            ${filteredTemplates.map(t => {
              const isActive = t.id === waActiveTemplateId;
              const statusColor = t.status === 'APPROVED' ? 'text-emerald-600' : t.status === 'REJECTED' ? 'text-rose-600' : 'text-amber-600';
              return `
                <div onclick="selectWaTemplate('${t.id}')" class="p-2 rounded-xl border cursor-pointer transition-all ${isActive ? 'bg-purple-50/70 border-purple-300 shadow-2xs' : 'border-slate-100 hover:bg-slate-50'} flex items-center space-x-2">
                  <div class="w-10 h-10 rounded-lg bg-amber-50 overflow-hidden flex-shrink-0 border border-slate-100">
                    <img src="${t.image || getTemplateThumb(t.name)}" alt="${t.name}" class="w-full h-full object-cover">
                  </div>
                  <div class="flex-1 min-w-0">
                    <div class="font-bold text-[11px] text-slate-900 truncate">${t.name}</div>
                    <div class="flex items-center space-x-1.5 mt-0.5">
                      <span class="text-[9px] px-1.5 py-0.2 rounded bg-purple-100 text-purple-700 font-medium">${t.category || 'MARKETING'}</span>
                      <span class="text-[9px] ${statusColor} font-semibold flex items-center">
                        ${t.status || 'APPROVED'}
                      </span>
                    </div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <!-- PANE 2: EDIT TEMPLATE -->
        <div class="w-80 flex-shrink-0 bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-3.5">
          <div class="flex items-center justify-between pb-2 border-b border-slate-100">
            <div class="min-w-0">
              <div class="flex items-center space-x-1.5">
                <span class="font-bold text-xs text-slate-900 truncate">${activeTmpl ? activeTmpl.name : 'Template'}</span>
                <span class="px-1.5 py-0.2 rounded-full text-[9px] font-bold ${activeTmpl?.status === 'APPROVED' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-700 border-amber-200'} border">● ${activeTmpl?.status || 'APPROVED'}</span>
              </div>
              <div class="text-[10px] text-slate-400">Meta Template (${activeTmpl?.language || 'en_US'}) • ${activeTmpl?.category || 'MARKETING'}</div>
            </div>
          </div>

          <!-- Message Content Inputs -->
          <div class="space-y-2">
            <div class="flex justify-between items-center text-[11px]">
              <label class="font-semibold text-slate-700">Header (Optional)</label>
              <span class="text-slate-400 font-mono text-[9px]">${(waTemplateFormState.header || '').length}/60</span>
            </div>
            <input type="text" value="${waTemplateFormState.header}" oninput="handleTemplateHeaderChange(this.value)"
                   class="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs bg-slate-50 focus:outline-none focus:border-purple-600">

            <div class="flex justify-between items-center text-[11px] pt-1">
              <label class="font-semibold text-slate-700">Body Message *</label>
              <span class="text-slate-400 font-mono text-[9px]">${(waTemplateFormState.body || '').length}/1024</span>
            </div>
            <textarea rows="3" oninput="handleTemplateBodyChange(this.value)"
                      class="w-full p-2.5 rounded-lg border border-slate-200 text-xs bg-slate-50 focus:outline-none focus:border-purple-600 leading-relaxed">${waTemplateFormState.body}</textarea>
          </div>

          <!-- Carousel Cards Manager -->
          <div class="space-y-2 pt-1 border-t border-slate-100">
            <div class="flex items-center justify-between">
              <div class="flex items-center space-x-1.5 text-xs font-bold text-slate-900">
                <span>Carousel Cards (${waTemplateFormState.cards.length})</span>
              </div>
              <button onclick="addCarouselCardPrompt()" class="text-[11px] font-bold text-purple-700 hover:underline flex items-center space-x-1">
                <span>+ Add Card</span>
              </button>
            </div>

            <div class="space-y-1.5">
              ${waTemplateFormState.cards.map((card, idx) => `
                <div class="p-2 rounded-xl border border-slate-200/80 bg-slate-50/70 flex items-center space-x-2.5">
                  <span class="w-4 h-4 rounded-full bg-slate-200 text-slate-700 font-bold flex items-center justify-center text-[9px]">${idx + 1}</span>
                  <div class="w-8 h-8 rounded-lg bg-white overflow-hidden flex-shrink-0 border border-slate-200">
                    <img src="${card.image}" alt="${card.title}" class="w-full h-full object-cover">
                  </div>
                  <div class="flex-1 min-w-0 text-xs">
                    <div class="font-bold text-slate-900 truncate">${card.title}</div>
                    <div class="text-[10px] text-slate-400 font-mono">${card.price} • ${card.unit}</div>
                  </div>
                  <div class="flex items-center space-x-1">
                    <button onclick="editCarouselCardPrompt(${idx})" class="p-1 text-slate-400 hover:text-slate-600"><i data-lucide="edit-2" class="w-3 h-3"></i></button>
                    <button onclick="deleteCarouselCard(${idx})" class="p-1 text-slate-400 hover:text-rose-600"><i data-lucide="trash-2" class="w-3 h-3"></i></button>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>

        </div>

        <!-- PANE 3: LIVE WHATSAPP MOBILE PHONE PREVIEW -->
        <div class="w-72 flex-shrink-0 bg-slate-100 rounded-3xl p-3 border border-slate-200 shadow-inner flex flex-col items-center">
          
          <div class="w-full max-w-[290px] bg-[#ECE5DD] rounded-2xl overflow-hidden shadow-lg border-4 border-slate-800 flex flex-col min-h-[520px]">
            <div class="bg-[#075E54] text-white px-3 py-1 flex justify-between items-center text-[10px]">
              <span class="font-mono">10:24</span>
              <div class="flex items-center space-x-1">
                <i data-lucide="wifi" class="w-2.5 h-2.5"></i>
                <i data-lucide="battery" class="w-2.5 h-2.5"></i>
              </div>
            </div>

            <div class="bg-[#075E54] text-white px-2.5 py-2 flex items-center justify-between shadow-xs">
              <div class="flex items-center space-x-2">
                <i data-lucide="arrow-left" class="w-3.5 h-3.5"></i>
                <div class="w-6 h-6 rounded-full bg-white text-[#075E54] font-bold flex items-center justify-center text-[9px]">NB</div>
                <div>
                  <div class="font-bold text-xs flex items-center space-x-1">
                    <span>Nastro Blu</span>
                    <i data-lucide="check-circle" class="w-2.5 h-2.5 text-emerald-300"></i>
                  </div>
                  <div class="text-[9px] text-emerald-100 font-light">Business Account</div>
                </div>
              </div>
            </div>

            <div class="flex-1 p-2 space-y-2 overflow-y-auto text-xs">
              <div class="bg-white rounded-xl rounded-tl-none p-2.5 shadow-xs border border-slate-200/80 space-y-1.5">
                <div class="font-bold text-slate-900 text-xs">${waTemplateFormState.header}</div>
                <div class="text-[11px] text-slate-700 whitespace-pre-line leading-snug">${waTemplateFormState.body.replace('{{customer_name}}', 'Ananya').replace('{{1}}', 'Ananya')}</div>
                <div class="text-[8px] text-slate-400 text-right font-mono">10:24 AM</div>
              </div>

              <div class="relative bg-white rounded-xl overflow-hidden shadow-xs border border-slate-200/80">
                <div class="relative h-28 bg-amber-50 overflow-hidden">
                  <img src="${waTemplateFormState.cards[waActiveCarouselCardIdx].image}" alt="product" class="w-full h-full object-cover">
                  <span class="absolute top-1.5 left-1.5 px-1.5 py-0.2 rounded-full text-[8px] font-bold bg-amber-500 text-white">
                    Naturally Grown
                  </span>
                </div>

                <div class="p-2 space-y-1">
                  <div class="font-bold text-xs text-slate-900">${waTemplateFormState.cards[waActiveCarouselCardIdx].title}</div>
                  <div class="text-[10px] text-slate-500 leading-snug">${waTemplateFormState.cards[waActiveCarouselCardIdx].subtitle}</div>
                  <div class="text-xs font-bold text-slate-900 font-mono">${waTemplateFormState.cards[waActiveCarouselCardIdx].price}</div>

                  <button type="button" class="w-full py-1.5 bg-slate-100 text-purple-700 font-bold rounded-lg text-xs flex items-center justify-center space-x-1">
                    <i data-lucide="shopping-bag" class="w-3 h-3"></i>
                    <span>Shop Now</span>
                  </button>
                </div>

                <div class="flex justify-center items-center space-x-1 pb-1.5">
                  ${waTemplateFormState.cards.map((c, i) => `
                    <button onclick="setPreviewCarouselCard(${i})" class="w-1.5 h-1.5 rounded-full ${i === waActiveCarouselCardIdx ? 'bg-purple-600' : 'bg-slate-300'}"></button>
                  `).join('')}
                </div>
              </div>
            </div>

            <div class="bg-white p-1.5 flex items-center space-x-1 border-t border-slate-200">
              <i data-lucide="smile" class="w-3.5 h-3.5 text-slate-400 ml-1"></i>
              <span class="text-[10px] text-slate-400 flex-1 px-1">Message</span>
              <i data-lucide="paperclip" class="w-3.5 h-3.5 text-slate-400"></i>
              <i data-lucide="camera" class="w-3.5 h-3.5 text-slate-400 mr-1"></i>
            </div>
          </div>

        </div>

        <!-- PANE 4: CREATE CAMPAIGN STEPPER & LAUNCH -->
        <div class="w-72 flex-shrink-0 bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-3.5">
          <div class="flex items-center justify-between pb-2 border-b border-slate-100">
            <span class="font-bold text-xs text-slate-900">Create Campaign</span>
            <span class="text-[10px] text-emerald-600 font-semibold flex items-center">
              <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1"></span>
              Ready
            </span>
          </div>

          <!-- Step 1: Campaign Name & Objective -->
          <div class="space-y-1.5">
            <div class="flex items-center space-x-2 text-xs font-bold text-slate-900">
              <span class="w-4 h-4 rounded-full bg-purple-600 text-white flex items-center justify-center text-[10px]">1</span>
              <span>Campaign & Goal</span>
            </div>
            <input type="text" id="wa-camp-name-input" value="${activeTmpl ? `${activeTmpl.name} Broadcast` : 'Nastro Blu Store Broadcast'}" class="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs bg-white text-slate-900">
            <select id="wa-camp-objective" class="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs bg-slate-50 text-slate-800">
              <option value="SALES_CONVERSION">Promote Products (Sales)</option>
              <option value="ABANDONED_CART">Abandoned Cart Recovery</option>
              <option value="REENGAGEMENT">Pantry Refill Reminder</option>
              <option value="ANNOUNCEMENT">Seasonal Harvest Announcement</option>
            </select>
          </div>

          <!-- Step 2: Audience Segment -->
          <div class="space-y-1.5 pt-1 border-t border-slate-100">
            <div class="flex items-center space-x-2 text-xs font-bold text-slate-900">
              <span class="w-4 h-4 rounded-full bg-purple-600 text-white flex items-center justify-center text-[10px]">2</span>
              <span>Audience (Opted-In Only)</span>
            </div>
            <select id="wa-camp-segment" onchange="waSelectedSegmentId=this.value" class="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs bg-slate-50 text-slate-800">
              <option value="">All Opted-In Contacts</option>
              ${waSegmentsCache.map(s => `
                <option value="${s.id}" ${waSelectedSegmentId === s.id ? 'selected' : ''}>${s.name} (${s.contact_count || 0})</option>
              `).join('')}
            </select>
            <p class="text-[10px] text-slate-400">Estimated eligible contacts: <strong>${selectedSegCount}</strong></p>
          </div>

          <!-- Step 3: Send Time -->
          <div class="space-y-1.5 pt-1 border-t border-slate-100">
            <div class="flex items-center space-x-2 text-xs font-bold text-slate-900">
              <span class="w-4 h-4 rounded-full bg-purple-600 text-white flex items-center justify-center text-[10px]">3</span>
              <span>Send Time</span>
            </div>
            <div class="space-y-1 text-xs">
              <label class="flex items-center space-x-2 text-slate-700 cursor-pointer">
                <input type="radio" name="send_time" value="now" checked class="text-purple-600">
                <span>Send Now</span>
              </label>
              <label class="flex items-center space-x-2 text-slate-700 cursor-pointer">
                <input type="radio" name="send_time" value="schedule" class="text-purple-600">
                <span class="font-medium">Schedule for Later</span>
              </label>
              <input type="datetime-local" id="wa-camp-schedule-at" class="w-full px-2 py-1 rounded border border-slate-200 text-[11px] text-slate-700">
            </div>
          </div>

          <!-- Step 4: Consent Safeguards -->
          <div class="space-y-1 pt-1 border-t border-slate-100 text-[11px] text-slate-600">
            <div class="flex items-center justify-between">
              <span>Opted-In Contacts Only</span>
              <span class="text-emerald-600 font-bold">Enforced</span>
            </div>
            <div class="flex items-center justify-between">
              <span>Empty Audience Guard</span>
              <span class="text-emerald-600 font-bold">Active</span>
            </div>
          </div>

          <!-- Actions -->
          <div class="pt-2 flex items-center space-x-2">
            <button onclick="openTestTemplateModal()" class="flex-1 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs transition-colors">
              Test Send
            </button>
            <button onclick="handleLaunchCampaignClick()" class="flex-1 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow-xs transition-colors">
              Launch Campaign
            </button>
          </div>

        </div>

      </div>
      `}

      <!-- BOTTOM ROW: TEMPLATE DETAILS + DELIVERY REPORT + CAMPAIGN SUMMARY -->
      <div class="grid grid-cols-1 md:grid-cols-12 gap-3.5">
        
        <div class="md:col-span-3 bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs space-y-1.5 text-xs">
          <span class="font-bold text-slate-900">Selected Template</span>
          <div class="flex items-center space-x-2">
            <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-50 text-purple-700">${activeTmpl?.category || 'MARKETING'}</span>
            <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${activeTmpl?.status === 'APPROVED' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}">● ${activeTmpl?.status || 'APPROVED'}</span>
          </div>
          <div class="text-[11px] text-slate-500 font-mono truncate">ID: <strong>${activeTmpl?.id || '-'}</strong></div>
          <div class="text-[10px] text-slate-400">Language: ${activeTmpl?.language || 'en_US'}</div>
        </div>

        <div class="md:col-span-5 bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div class="flex items-center space-x-4">
            <div class="relative w-16 h-16 flex-shrink-0">
              <svg viewBox="0 0 36 36" class="w-full h-full transform -rotate-90">
                <circle cx="18" cy="18" r="15.915" fill="transparent" stroke="#e2e8f0" stroke-width="3" />
                <circle cx="18" cy="18" r="15.915" fill="transparent" stroke="#10b981" stroke-width="3" stroke-dasharray="${Math.round(Number(deliveryRatePct))} ${100 - Math.round(Number(deliveryRatePct))}" stroke-dashoffset="0" />
              </svg>
              <div class="absolute inset-0 flex flex-col items-center justify-center">
                <span class="text-xs font-extrabold text-slate-900 font-mono leading-none">${deliveryRatePct}%</span>
                <span class="text-[7px] text-slate-400 font-semibold">Delivery Rate</span>
              </div>
            </div>

            <div class="space-y-0.5 text-[11px]">
              <div class="flex items-center space-x-1.5"><span class="w-1.5 h-1.5 rounded-full bg-purple-600"></span><span class="text-slate-500">Sent:</span><strong class="text-slate-900 font-mono">${totalSent}</strong></div>
              <div class="flex items-center space-x-1.5"><span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span><span class="text-slate-500">Delivered:</span><strong class="text-slate-900 font-mono">${totalDelivered} (${deliveryRatePct}%)</strong></div>
              <div class="flex items-center space-x-1.5"><span class="w-1.5 h-1.5 rounded-full bg-blue-500"></span><span class="text-slate-500">Read:</span><strong class="text-slate-900 font-mono">${totalRead} (${readRatePct}%)</strong></div>
              <div class="flex items-center space-x-1.5"><span class="w-1.5 h-1.5 rounded-full bg-purple-500"></span><span class="text-slate-500">Replied:</span><strong class="text-slate-900 font-mono">${totalReplied} (${replyRatePct}%)</strong></div>
              <div class="flex items-center space-x-1.5"><span class="w-1.5 h-1.5 rounded-full bg-rose-500"></span><span class="text-slate-500">Not Delivered:</span><strong class="text-slate-900 font-mono">${totalFailed}</strong></div>
            </div>
          </div>

          <button onclick="loadWaCampaignsView()" class="px-2.5 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-700 flex items-center space-x-1">
            <i data-lucide="refresh-cw" class="w-3 h-3 text-purple-600"></i>
            <span>Refresh Stats</span>
          </button>
        </div>

        <div class="md:col-span-4 bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div class="space-y-1 text-xs">
            <span class="font-bold text-slate-900 flex items-center space-x-1">
              <i data-lucide="bar-chart-3" class="w-3.5 h-3.5 text-purple-600"></i>
              <span>Latest Campaign</span>
            </span>
            <div class="text-[11px] text-slate-600 font-semibold truncate max-w-[180px]">${latestCamp ? latestCamp.name : 'No campaigns yet'}</div>
            <div class="text-base font-extrabold text-purple-700 font-mono">₹${totalCostInr.toFixed(2)}</div>
            <div class="text-[10px] text-slate-400">Meta rate: ₹0.7846 / msg</div>
          </div>

          <button onclick="setWaCampaignSubNav('Broadcasts')" class="p-2.5 rounded-xl bg-purple-50 hover:bg-purple-100 border border-purple-200 text-purple-700 text-xs font-bold">
            View All (${waCampaignsCache.length})
          </button>
        </div>

      </div>

    </div>
  `;

  lucide.createIcons();
}

function handleWaTemplateSearch(val) {
  waTemplateSearchQuery = val;
  loadWaCampaignsView();
}

function setWaCampaignSubNav(sub) {
  waCampSubNav = sub;
  loadWaCampaignsView();
}

function selectWaTemplate(id) {
  waActiveTemplateId = id;
  const tmpl = waTemplatesCache.find(t => t.id === id);
  if (tmpl) {
    waTemplateFormState.header = tmpl.header_content || tmpl.name;
    waTemplateFormState.body = tmpl.body_text || waTemplateFormState.body;
    showToast(`Loaded template: ${tmpl.name}`, 'info');
  }
  loadWaCampaignsView();
}

function handleTemplateHeaderChange(val) {
  waTemplateFormState.header = val;
  const previewBubble = document.querySelector('#view-content .font-bold.text-slate-900.text-xs');
  if (previewBubble) previewBubble.textContent = val;
}

function handleTemplateBodyChange(val) {
  waTemplateFormState.body = val;
  const bodyEl = document.querySelector('#view-content .text-\\[11px\\].text-slate-700.whitespace-pre-line');
  if (bodyEl) bodyEl.textContent = val.replace('{{customer_name}}', 'Ananya').replace('{{1}}', 'Ananya');
}

function setPreviewCarouselCard(idx) {
  waActiveCarouselCardIdx = idx;
  loadWaCampaignsView();
}

function addCarouselCardPrompt() {
  const title = prompt('Enter Product Card Title:', 'Dry Fruit Laddu');
  if (!title) return;
  const price = prompt('Enter Price or Starting Price:', 'From ₹399');
  if (!price) return;
  waTemplateFormState.cards.push({
    id: 'c_' + Date.now(),
    title: title,
    subtitle: 'Freshly prepared with pure Desi Ghee',
    price: price,
    unit: '500 g',
    image: '/assets/brand/Choose%20Better%20Eat%20Better.jpeg',
    button: 'Shop Now'
  });
  loadWaCampaignsView();
  showToast(`Added ${title} card to carousel`, 'success');
}

function editCarouselCardPrompt(idx) {
  const card = waTemplateFormState.cards[idx];
  const newTitle = prompt('Edit Title:', card.title);
  if (!newTitle) return;
  card.title = newTitle;
  loadWaCampaignsView();
  showToast('Card updated', 'success');
}

function deleteCarouselCard(idx) {
  if (waTemplateFormState.cards.length <= 1) {
    showToast('Carousel must have at least 1 card', 'error');
    return;
  }
  waTemplateFormState.cards.splice(idx, 1);
  if (waActiveCarouselCardIdx >= waTemplateFormState.cards.length) {
    waActiveCarouselCardIdx = 0;
  }
  loadWaCampaignsView();
  showToast('Card removed from carousel', 'info');
}

async function syncCampaignTemplatesFromMeta() {
  try {
    showToast('Syncing templates from Meta WABA...', 'info');
    const res = await api('/api/v1/crm/whatsapp-suite/templates/sync', { method: 'POST' });
    showToast(`Templates synced (${res.synced_count || 0} updated)`, 'success');
    await loadWaCampaignsView();
  } catch (err) {
    showToast('Template sync failed: ' + err.message, 'error');
  }
}

function openTestTemplateModal() {
  const activeTmpl = waTemplatesCache.find(t => t.id === waActiveTemplateId) || waTemplatesCache[0];
  if (!activeTmpl) return showToast('Select a template first', 'error');

  let modal = document.getElementById('wa-test-template-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'wa-test-template-modal';
    document.body.appendChild(modal);
  }
  modal.className = 'fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4';
  modal.innerHTML = `
    <div class="bg-white rounded-2xl w-full max-w-md p-6 border border-slate-200 shadow-2xl space-y-4">
      <div class="flex items-center justify-between pb-3 border-b border-slate-100">
        <h3 class="font-bold text-sm text-slate-900">Send Test Template</h3>
        <button onclick="document.getElementById('wa-test-template-modal').remove()" class="p-1 text-slate-400 hover:text-slate-600"><i data-lucide="x" class="w-4 h-4"></i></button>
      </div>
      <form onsubmit="submitTestTemplateSend(event, '${activeTmpl.id}')" class="space-y-3 text-xs">
        <div>
          <label class="block font-semibold text-slate-700 mb-1">Template</label>
          <div class="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 font-mono text-slate-700">${activeTmpl.name} (${activeTmpl.status})</div>
        </div>
        <div>
          <label class="block font-semibold text-slate-700 mb-1">Recipient WhatsApp Phone *</label>
          <input type="tel" id="test-tpl-phone" required value="+919063917836" placeholder="+919063917836" class="w-full px-3 py-2 rounded-lg border border-slate-200 font-mono">
        </div>
        <div class="flex justify-end space-x-2 pt-2">
          <button type="button" onclick="document.getElementById('wa-test-template-modal').remove()" class="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 font-semibold">Cancel</button>
          <button type="submit" class="px-4 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-700 text-white font-bold">Send Test</button>
        </div>
      </form>
    </div>
  `;
  if (window.lucide) lucide.createIcons();
}

async function submitTestTemplateSend(e, templateId) {
  e.preventDefault();
  const phone = document.getElementById('test-tpl-phone')?.value?.trim();
  if (!phone) return;
  try {
    const res = await api('/api/v1/crm/whatsapp-suite/templates/test', {
      method: 'POST',
      body: JSON.stringify({ templateId, recipientPhone: phone, variableValues: { 1: 'Valued Customer', customer_name: 'Valued Customer' } })
    });
    document.getElementById('wa-test-template-modal')?.remove();
    if (res.success && res.status !== 'FAILED') {
      showToast(`Test template sent to ${phone} (${res.status})`, 'success');
    } else {
      showToast(res.delivery_note || 'Test delivery failed', 'error');
    }
  } catch (err) {
    showToast('Test send error: ' + err.message, 'error');
  }
}

async function launchExistingCampaign(campaignId) {
  try {
    const res = await api(`/api/v1/crm/whatsapp-suite/campaigns/${campaignId}/launch`, { method: 'POST' });
    const c = res.campaign || {};
    showToast(`Campaign status: ${c.status} (${c.sent_count || 0}/${c.total_recipients || 0} sent)`, c.status === 'FAILED' ? 'error' : 'success');
    await loadWaCampaignsView();
  } catch (err) {
    showToast('Launch failed: ' + err.message, 'error');
  }
}

async function handleLaunchCampaignClick() {
  const activeTmpl = waTemplatesCache.find(t => t.id === waActiveTemplateId) || waTemplatesCache[0];
  if (!activeTmpl) return showToast('Please select a template before launching', 'error');

  const name = document.getElementById('wa-camp-name-input')?.value?.trim() || `${activeTmpl.name} Broadcast`;
  const objective = document.getElementById('wa-camp-objective')?.value || 'SALES_CONVERSION';
  const segmentId = document.getElementById('wa-camp-segment')?.value || null;
  const sendMode = document.querySelector('input[name="send_time"]:checked')?.value || 'now';
  const scheduledAt = sendMode === 'schedule' ? (document.getElementById('wa-camp-schedule-at')?.value || new Date(Date.now() + 3600000).toISOString()) : null;

  try {
    const createdRes = await api('/api/v1/crm/whatsapp-suite/campaigns', {
      method: 'POST',
      body: JSON.stringify({
        name,
        objective,
        campaign_type: sendMode === 'schedule' ? 'SCHEDULED_SERIES' : 'ONE_TIME_BROADCAST',
        template_id: activeTmpl.id,
        audience_segment_id: segmentId || null,
        scheduled_at: scheduledAt
      })
    });

    const camp = createdRes.campaign;
    if (sendMode === 'now' && camp?.id) {
      await launchExistingCampaign(camp.id);
    } else {
      showToast(`Campaign "${name}" saved/scheduled`, 'success');
      await loadWaCampaignsView();
    }
  } catch (e) {
    showToast('Campaign creation failed: ' + e.message, 'error');
  }
}
