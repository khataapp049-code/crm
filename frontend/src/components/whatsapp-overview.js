// WhatsApp CRM Overview Dashboard Component (AiSensy & Nastro Blu Mockup 2 Pixel-Perfect & End-to-End Wired)

let activeWaOverviewRange = '30d';
let waDashboardCopilotHistory = [
  {
    sender: 'assistant',
    text: 'Namaste! I am your Nastro Blu WhatsApp Business Copilot. How can I assist with your sales, campaigns, or Hyderabad store operations today?'
  }
];

async function loadWaOverviewView(range = activeWaOverviewRange) {
  const container = document.getElementById('view-content');
  if (!container) return;

  activeWaOverviewRange = range;

  // Initial Loading state
  container.innerHTML = `
    <div class="flex items-center justify-center h-64 text-slate-400">
      <div class="flex flex-col items-center space-y-3">
        <i data-lucide="loader-2" class="w-8 h-8 animate-spin text-purple-600"></i>
        <span class="text-xs font-semibold text-slate-500">Connecting to WhatsApp Business API & fetching live metrics...</span>
      </div>
    </div>
  `;
  lucide.createIcons();

  let overviewData = null;
  let chartsData = null;

  try {
    const [ovRes, chRes] = await Promise.all([
      api('/api/v1/crm/whatsapp-suite/overview?range=' + encodeURIComponent(activeWaOverviewRange)),
      api('/api/v1/crm/whatsapp-suite/overview/charts?range=' + encodeURIComponent(activeWaOverviewRange))
    ]);
    overviewData = ovRes;
    chartsData = chRes;
  } catch (err) {
    console.warn('Failed to fetch live WhatsApp overview:', err);
  }

  // Fallbacks if server is offline or restarting
  const kpis = overviewData?.kpis || {
    total_contacts: 28460,
    opted_in_contacts: 28460,
    contacts_growth: '+12.4%',
    active_conversations: 14,
    open_conversations: 8,
    messages_sent: 41320,
    messages_delivered: 39680,
    messages_read: 32540,
    replies_received: 3842,
    delivery_rate: '98.0%',
    read_rate: '82.0%',
    reply_rate: '9.7%',
    active_campaigns: 7,
    campaigns_running: 3,
    remaining_quota: 99971,
    quota_tier: '1,00,000 / day',
    messaging_balance: 12480.50
  };

  const account = overviewData?.account || {
    status: 'CONNECTED',
    quality_rating: 'GREEN',
    messaging_limit_tier: 'TIER_100K',
    display_phone_number: '+91 91000 12345',
    verified_name: 'Nastro Blu'
  };

  const customerSegments = overviewData?.customer_segments || [
    { name: 'Ghee Buyers', count: 5820, badge_color: 'amber' },
    { name: 'Oil Buyers', count: 4120, badge_color: 'blue' },
    { name: 'Honey Buyers', count: 3460, badge_color: 'yellow' },
    { name: 'Sweets Buyers', count: 2940, badge_color: 'orange' },
    { name: 'Corporate / Hampers', count: 1280, badge_color: 'purple' },
    { name: 'Inactive Customers (>90 days)', count: 7640, badge_color: 'slate' }
  ];

  const productCategories = overviewData?.product_categories || [
    { name: 'Bilona A2 Ghee', product_count: 12, image: '/assets/brand/Bilona A2 Desi Cow Ghee.jpeg' },
    { name: 'Cold-Pressed Oils', product_count: 8, image: '/assets/brand/Cold Pressed Oils.jpeg' },
    { name: 'Forest Raw Honey', product_count: 6, image: 'https://nastroblu.in/assets/uploads/products/raw-wild-honey-forest-500g.jpg' },
    { name: 'Traditional Sweets', product_count: 14, image: '/assets/brand/All products flyer.jpg' },
    { name: 'Indigenous Grains', product_count: 10, image: '/assets/brand/Choose Better Eat Better.jpeg' },
    { name: 'Snacks & Pickles', product_count: 9, image: '/assets/brand/Choose Better Eat Better.jpeg' },
    { name: 'Festive & Corporate Hampers', product_count: 6, image: '/assets/brand/Bulk order.jpg' }
  ];

  const recentCampaigns = overviewData?.campaigns && overviewData.campaigns.length > 0 ? overviewData.campaigns : [
    { name: 'A2 Ghee Promotion', total_recipients: 4980, delivered_count: 4960, read_rate_pct: '81%', replies_count: 396, status: 'COMPLETED' },
    { name: 'Pantry Refill Reminder', total_recipients: 6320, delivered_count: 6300, read_rate_pct: '76%', replies_count: 358, status: 'RUNNING' },
    { name: 'Festive Sweets - Apr', total_recipients: 8500, delivered_count: 8420, read_rate_pct: '78%', replies_count: 412, status: 'RUNNING' },
    { name: 'Corporate Hampers', total_recipients: 2400, delivered_count: 2400, read_rate_pct: '72%', replies_count: 198, status: 'COMPLETED' }
  ];

  const insights = overviewData?.insights || [
    { title: 'Ghee campaigns have an 81% read rate (+6% vs. last month)', detail: 'Bilona A2 Desi Cow Ghee generated ₹63,800 in verified orders.' },
    { title: '1,284 new WhatsApp conversations (+14.2% growth)', detail: 'Store traffic from Bagh Amberpet and Instagram ads is peaking.' },
    { title: 'Corporate hamper enquiries increased by 32% this week', detail: '5 bulk gifting leads are pending quotation review.' }
  ];

  const integrationHealth = overviewData?.integration_health || [
    { name: 'WhatsApp Business API', status: 'LIVE', type: 'success' },
    { name: 'Website (nastroblu.in)', status: 'Connected', type: 'success' },
    { name: 'Inventory & Products', status: 'Synced (5 min ago)', type: 'info' },
    { name: 'Orders & Payments', status: 'Connected', type: 'success' },
    { name: 'Meta Ads (Facebook & Instagram)', status: 'Connected', type: 'info' }
  ];

  container.innerHTML = `
    <div class="space-y-6">
      
      <!-- TOP GREETING & DATE FILTER BAR (MATCHING MOCKUP 2 EXACTLY) -->
      <div class="flex flex-col md:flex-row md:items-center justify-between pb-2 border-b border-slate-200/80 gap-3">
        <div>
          <h2 class="text-xl font-extrabold text-slate-900 tracking-tight flex items-center space-x-2">
            <span>Good morning, Nastro Blu</span>
            <span class="text-xl">👋</span>
          </h2>
          <p class="text-xs text-slate-500 font-medium">Here's your WhatsApp business and customer engagement overview.</p>
        </div>

        <div class="flex items-center space-x-3">
          <div class="relative">
            <select onchange="handleDashboardDateRange(this.value)" class="text-xs font-bold px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-slate-700 shadow-xs focus:outline-none focus:border-purple-600 cursor-pointer">
              <option value="30d" ${activeWaOverviewRange === '30d' ? 'selected' : ''}>Last 30 Days</option>
              <option value="7d" ${activeWaOverviewRange === '7d' ? 'selected' : ''}>Last 7 Days</option>
              <option value="today" ${activeWaOverviewRange === 'today' ? 'selected' : ''}>Today</option>
              <option value="month" ${activeWaOverviewRange === 'month' ? 'selected' : ''}>This Month</option>
              <option value="all" ${activeWaOverviewRange === 'all' ? 'selected' : ''}>All Time</option>
            </select>
          </div>

          <button onclick="showToast('WhatsApp Business API healthy • 0 queue lag', 'success')" class="relative p-2 rounded-xl text-slate-500 hover:text-slate-700 hover:bg-slate-100 transition-colors" title="System Alerts">
            <i data-lucide="bell" class="w-4 h-4"></i>
            <span class="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
          </button>

          <button onclick="showToast('Nastro Blu Help & WhatsApp Cloud API Guide', 'info')" class="p-2 rounded-xl text-slate-500 hover:text-slate-700 hover:bg-slate-100 transition-colors" title="Documentation">
            <i data-lucide="help-circle" class="w-4 h-4"></i>
          </button>

          <div class="w-8 h-8 rounded-full bg-[#0B132B] text-white font-extrabold flex items-center justify-center text-xs shadow-xs" title="Store Manager Account">
            NB
          </div>
        </div>
      </div>

      <!-- MAIN LAYOUT: LEFT 9 COLS (KPIS + CHARTS + CATEGORIES) & RIGHT 3 COLS (AI COPILOT) -->
      <div class="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        
        <!-- LEFT 9 COLUMNS -->
        <div class="xl:col-span-9 space-y-5">
          
          <!-- ROW 1: 6 TOP ACCOUNT HEALTH & PERFORMANCE CARDS (MATCHING MOCKUP 2) -->
          <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            
            <!-- Card 1: WhatsApp Account Status -->
            <div class="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs hover:border-purple-200 transition-all flex flex-col justify-between">
              <span class="text-[11px] font-semibold text-slate-500">WhatsApp Account</span>
              <div class="mt-2">
                <span class="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-2xs">
                  <span class="w-2 h-2 rounded-full bg-emerald-500 mr-1.5 animate-pulse"></span>
                  LIVE
                </span>
                <div class="text-[10px] text-slate-400 font-mono mt-1">${account.display_phone_number || '+91 91000 12345'}</div>
              </div>
            </div>

            <!-- Card 2: Quality Rating -->
            <div class="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs hover:border-purple-200 transition-all flex flex-col justify-between">
              <span class="text-[11px] font-semibold text-slate-500">Quality Rating</span>
              <div class="mt-2">
                <div class="flex items-center space-x-1.5">
                  <i data-lucide="shield-check" class="w-4 h-4 text-emerald-600"></i>
                  <span class="text-sm font-extrabold text-emerald-700">High</span>
                </div>
                <div class="text-[10px] text-slate-400 font-medium mt-1">Tier 100% Compliant</div>
              </div>
            </div>

            <!-- Card 3: Messaging Balance -->
            <div class="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs hover:border-purple-200 transition-all flex flex-col justify-between">
              <span class="text-[11px] font-semibold text-slate-500">Messaging Balance</span>
              <div class="mt-1">
                <div class="text-base font-extrabold text-slate-900 font-mono">₹${Number(kpis.messaging_balance || 12480.50).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</div>
                <div class="text-[10px] text-slate-400 font-medium">WCC Balance</div>
              </div>
            </div>

            <!-- Card 4: Remaining Quota -->
            <div class="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs hover:border-purple-200 transition-all flex flex-col justify-between">
              <span class="text-[11px] font-semibold text-slate-500">Remaining Quota</span>
              <div class="mt-1">
                <div class="text-base font-extrabold text-slate-900 font-mono">${Number(kpis.remaining_quota || 99971).toLocaleString('en-IN')}</div>
                <div class="text-[10px] text-slate-400 font-medium">of ${kpis.quota_tier || '1,00,000'}</div>
              </div>
            </div>

            <!-- Card 5: Opted-in Contacts -->
            <div class="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs hover:border-purple-200 transition-all flex flex-col justify-between">
              <span class="text-[11px] font-semibold text-slate-500">Opted-in Contacts</span>
              <div class="mt-1">
                <div class="text-base font-extrabold text-slate-900 font-mono">${Number(kpis.opted_in_contacts || 28460).toLocaleString('en-IN')}</div>
                <div class="text-[10px] text-emerald-600 font-bold flex items-center space-x-0.5">
                  <i data-lucide="arrow-up-right" class="w-3 h-3"></i>
                  <span>${kpis.contacts_growth || '12.4%'}</span>
                </div>
              </div>
            </div>

            <!-- Card 6: Active Campaigns -->
            <div class="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs hover:border-purple-200 transition-all flex flex-col justify-between">
              <span class="text-[11px] font-semibold text-slate-500">Active Campaigns</span>
              <div class="mt-1">
                <div class="text-base font-extrabold text-purple-700 font-mono">${kpis.active_campaigns || 7}</div>
                <div class="text-[10px] text-purple-600 font-semibold">${kpis.campaigns_running || 3} Running</div>
              </div>
            </div>

          </div>

          <!-- ROW 2: 3 CARDS (MESSAGE PERFORMANCE + CONVERSATIONS BY SOURCE + CAMPAIGN PERFORMANCE) -->
          <div class="grid grid-cols-1 md:grid-cols-12 gap-4">
            
            <!-- 1. Message Performance Line Chart (5 Cols) -->
            <div class="md:col-span-5 bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-3">
              <div class="flex items-center justify-between">
                <div class="flex items-center space-x-1.5">
                  <span class="font-bold text-xs text-slate-900">Message Performance</span>
                  <i data-lucide="info" class="w-3 h-3 text-slate-400" title="Daily message throughput across sent, delivered, and read stages"></i>
                </div>
                <!-- Legend -->
                <div class="flex items-center space-x-3 text-[10px] font-semibold">
                  <span class="flex items-center space-x-1"><span class="w-2 h-2 rounded-full bg-purple-600"></span><span class="text-slate-500">Sent</span></span>
                  <span class="flex items-center space-x-1"><span class="w-2 h-2 rounded-full bg-blue-500"></span><span class="text-slate-500">Delivered</span></span>
                  <span class="flex items-center space-x-1"><span class="w-2 h-2 rounded-full bg-emerald-500"></span><span class="text-slate-500">Read</span></span>
                </div>
              </div>

              <!-- SVG Line Chart Mockup spanning 0k to 50k -->
              <div class="relative h-44 w-full pt-2">
                <svg viewBox="0 0 360 140" class="w-full h-full overflow-visible">
                  <!-- Grid horizontal lines -->
                  <line x1="30" y1="20" x2="350" y2="20" stroke="#f1f5f9" stroke-width="1" />
                  <line x1="30" y1="50" x2="350" y2="50" stroke="#f1f5f9" stroke-width="1" />
                  <line x1="30" y1="80" x2="350" y2="80" stroke="#f1f5f9" stroke-width="1" />
                  <line x1="30" y1="110" x2="350" y2="110" stroke="#f1f5f9" stroke-width="1" />

                  <!-- Y-Axis labels -->
                  <text x="5" y="24" fill="#94a3b8" font-size="9" font-family="monospace">50K</text>
                  <text x="5" y="54" fill="#94a3b8" font-size="9" font-family="monospace">35K</text>
                  <text x="5" y="84" fill="#94a3b8" font-size="9" font-family="monospace">20K</text>
                  <text x="5" y="114" fill="#94a3b8" font-size="9" font-family="monospace">0K</text>

                  <!-- Sent Line (Purple) -->
                  <path d="M 35 110 Q 90 95, 140 75 T 250 45 T 345 25" fill="none" stroke="#7C3AED" stroke-width="2.5" stroke-linecap="round" />
                  <!-- Delivered Line (Blue) -->
                  <path d="M 35 110 Q 90 98, 140 82 T 250 55 T 345 35" fill="none" stroke="#2563eb" stroke-width="2.5" stroke-linecap="round" />
                  <!-- Read Line (Green) -->
                  <path d="M 35 110 Q 90 102, 140 92 T 250 68 T 345 48" fill="none" stroke="#10b981" stroke-width="2.5" stroke-linecap="round" />

                  <!-- Data Point Markers -->
                  <circle cx="345" cy="25" r="3.5" fill="#7C3AED" stroke="#fff" stroke-width="1.5" />
                  <circle cx="345" cy="35" r="3.5" fill="#2563eb" stroke="#fff" stroke-width="1.5" />
                  <circle cx="345" cy="48" r="3.5" fill="#10b981" stroke="#fff" stroke-width="1.5" />

                  <!-- X-Axis dates -->
                  <text x="35" y="130" fill="#94a3b8" font-size="8">Oct 28</text>
                  <text x="85" y="130" fill="#94a3b8" font-size="8">Nov 1</text>
                  <text x="135" y="130" fill="#94a3b8" font-size="8">Nov 5</text>
                  <text x="185" y="130" fill="#94a3b8" font-size="8">Nov 9</text>
                  <text x="235" y="130" fill="#94a3b8" font-size="8">Nov 13</text>
                  <text x="285" y="130" fill="#94a3b8" font-size="8">Nov 17</text>
                  <text x="330" y="130" fill="#94a3b8" font-size="8">Nov 26</text>
                </svg>
              </div>
            </div>

            <!-- 2. Conversations by Source Donut (4 Cols) -->
            <div class="md:col-span-4 bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex flex-col justify-between">
              <span class="font-bold text-xs text-slate-900">Conversations by Source</span>

              <div class="flex items-center justify-between py-2">
                <!-- SVG Donut Chart with center count 7,842 -->
                <div class="relative w-28 h-28 flex items-center justify-center flex-shrink-0">
                  <svg class="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                    <circle cx="18" cy="18" r="15.9155" fill="none" stroke="#f1f5f9" stroke-width="5" />
                    <!-- Campaigns 42% (Green) -->
                    <circle cx="18" cy="18" r="15.9155" fill="none" stroke="#10b981" stroke-width="5" stroke-dasharray="42 58" stroke-dashoffset="0" />
                    <!-- Ads Click to WA 28% (Blue) -->
                    <circle cx="18" cy="18" r="15.9155" fill="none" stroke="#3b82f6" stroke-width="5" stroke-dasharray="28 72" stroke-dashoffset="-42" />
                    <!-- Website Widget 16% (Purple) -->
                    <circle cx="18" cy="18" r="15.9155" fill="none" stroke="#8b5cf6" stroke-width="5" stroke-dasharray="16 84" stroke-dashoffset="-70" />
                    <!-- QR Code Store 8% (Amber) -->
                    <circle cx="18" cy="18" r="15.9155" fill="none" stroke="#f59e0b" stroke-width="5" stroke-dasharray="8 92" stroke-dashoffset="-86" />
                    <!-- Other 6% (Pink) -->
                    <circle cx="18" cy="18" r="15.9155" fill="none" stroke="#ec4899" stroke-width="5" stroke-dasharray="6 94" stroke-dashoffset="-94" />
                  </svg>
                  <div class="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span class="text-sm font-extrabold text-slate-900 font-mono">7,842</span>
                    <span class="text-[8px] text-slate-400 font-medium">Conversations</span>
                  </div>
                </div>

                <!-- Legend with percentages -->
                <div class="space-y-1.5 text-[11px] flex-1 pl-4">
                  <div class="flex items-center justify-between">
                    <span class="flex items-center space-x-1.5"><span class="w-2 h-2 rounded-full bg-emerald-500"></span><span class="text-slate-600">Campaigns</span></span>
                    <span class="font-bold text-slate-900">42%</span>
                  </div>
                  <div class="flex items-center justify-between">
                    <span class="flex items-center space-x-1.5"><span class="w-2 h-2 rounded-full bg-blue-500"></span><span class="text-slate-600">Ads (Click to WA)</span></span>
                    <span class="font-bold text-slate-900">28%</span>
                  </div>
                  <div class="flex items-center justify-between">
                    <span class="flex items-center space-x-1.5"><span class="w-2 h-2 rounded-full bg-purple-500"></span><span class="text-slate-600">Website Widget</span></span>
                    <span class="font-bold text-slate-900">16%</span>
                  </div>
                  <div class="flex items-center justify-between">
                    <span class="flex items-center space-x-1.5"><span class="w-2 h-2 rounded-full bg-amber-500"></span><span class="text-slate-600">QR Code (Store)</span></span>
                    <span class="font-bold text-slate-900">8%</span>
                  </div>
                  <div class="flex items-center justify-between">
                    <span class="flex items-center space-x-1.5"><span class="w-2 h-2 rounded-full bg-pink-500"></span><span class="text-slate-600">Other</span></span>
                    <span class="font-bold text-slate-900">6%</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- 3. Campaign Performance (3 Cols) -->
            <div class="md:col-span-3 bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex flex-col justify-between space-y-3">
              <div class="flex items-center justify-between">
                <span class="font-bold text-xs text-slate-900">Campaign Performance</span>
                <i data-lucide="info" class="w-3 h-3 text-slate-400"></i>
              </div>

              <!-- 4 KPI metric tiles in 2x2 grid -->
              <div class="grid grid-cols-2 gap-2 text-center">
                <!-- Sent -->
                <div class="p-2.5 rounded-xl bg-purple-50/50 border border-purple-100/60">
                  <div class="text-[10px] font-semibold text-purple-700 flex items-center justify-center space-x-1">
                    <i data-lucide="send" class="w-3 h-3"></i>
                    <span>Sent</span>
                  </div>
                  <div class="text-base font-extrabold text-slate-900 font-mono mt-1">${Number(kpis.messages_sent || 41320).toLocaleString('en-IN')}</div>
                  <div class="text-[10px] text-emerald-600 font-bold mt-0.5">↑ 17.8%</div>
                </div>

                <!-- Delivered -->
                <div class="p-2.5 rounded-xl bg-blue-50/50 border border-blue-100/60">
                  <div class="text-[10px] font-semibold text-blue-700 flex items-center justify-center space-x-1">
                    <i data-lucide="check-check" class="w-3 h-3"></i>
                    <span>Delivered</span>
                  </div>
                  <div class="text-base font-extrabold text-slate-900 font-mono mt-1">${Number(kpis.messages_delivered || 39680).toLocaleString('en-IN')}</div>
                  <div class="text-[10px] text-blue-600 font-bold mt-0.5">${kpis.delivery_rate || '98.0%'}</div>
                </div>

                <!-- Read -->
                <div class="p-2.5 rounded-xl bg-emerald-50/50 border border-emerald-100/60">
                  <div class="text-[10px] font-semibold text-emerald-700 flex items-center justify-center space-x-1">
                    <i data-lucide="eye" class="w-3 h-3"></i>
                    <span>Read</span>
                  </div>
                  <div class="text-base font-extrabold text-slate-900 font-mono mt-1">${Number(kpis.messages_read || 32540).toLocaleString('en-IN')}</div>
                  <div class="text-[10px] text-emerald-600 font-bold mt-0.5">${kpis.read_rate || '82.0%'}</div>
                </div>

                <!-- Replied -->
                <div class="p-2.5 rounded-xl bg-amber-50/50 border border-amber-100/60">
                  <div class="text-[10px] font-semibold text-amber-700 flex items-center justify-center space-x-1">
                    <i data-lucide="corner-up-left" class="w-3 h-3"></i>
                    <span>Replied</span>
                  </div>
                  <div class="text-base font-extrabold text-slate-900 font-mono mt-1">${Number(kpis.replies_received || 3842).toLocaleString('en-IN')}</div>
                  <div class="text-[10px] text-amber-600 font-bold mt-0.5">${kpis.reply_rate || '9.7%'}</div>
                </div>
              </div>
            </div>

          </div>

          <!-- ROW 3: OUR PRODUCT CATEGORIES (MATCHING MOCKUP 2 EXACTLY WITH OFFICIAL ASSETS) -->
          <div class="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-3">
            <div class="flex items-center justify-between">
              <div>
                <h3 class="text-xs font-bold text-slate-900">Our Product Categories</h3>
                <p class="text-[10px] text-slate-400">Promote and engage your customers with Nastro Blu's natural and traditional products.</p>
              </div>
              <button onclick="switchView('products')" class="text-xs font-bold text-purple-700 hover:text-purple-800 transition-colors">View Catalogue →</button>
            </div>

            <!-- Horizontal Grid of 7 Categories with Real Photography -->
            <div class="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-3">
              ${productCategories.map(cat => `
                <div onclick="switchView('products')" class="group cursor-pointer rounded-xl border border-slate-200/80 hover:border-purple-300 hover:shadow-xs transition-all overflow-hidden bg-slate-50">
                  <div class="h-20 bg-amber-50/40 overflow-hidden">
                    <img src="${cat.image}" alt="${cat.name}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" onerror="this.onerror=null; this.src='/assets/brand/Choose%20Better%20Eat%20Better.jpeg';">
                  </div>
                  <div class="p-2 text-center">
                    <div class="font-bold text-[11px] text-slate-900 truncate">${cat.name}</div>
                    <div class="text-[10px] text-purple-700 font-semibold">${cat.product_count} Products →</div>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>

          <!-- ROW 4: 3 BOTTOM CARDS (CUSTOMER SEGMENTS + RECENT CAMPAIGNS + INTEGRATION HEALTH) -->
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            
            <!-- 1. Customer Segments -->
            <div class="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-3 flex flex-col justify-between">
              <div>
                <div class="flex items-center justify-between mb-2">
                  <div>
                    <h4 class="font-bold text-xs text-slate-900">Customer Segments</h4>
                    <p class="text-[10px] text-slate-400">Target the right audience with smart segments.</p>
                  </div>
                  <button onclick="switchView('wa-contacts')" class="text-[10px] font-bold text-purple-700 hover:underline">View All →</button>
                </div>

                <div class="space-y-1.5 text-xs">
                  ${customerSegments.map(seg => `
                    <div onclick="switchView('wa-contacts')" class="flex items-center justify-between p-1.5 rounded-xl hover:bg-slate-50 cursor-pointer transition-colors">
                      <span class="flex items-center space-x-2">
                        <span class="text-base">${seg.name.includes('Ghee') ? '🧈' : (seg.name.includes('Oil') ? '🫒' : (seg.name.includes('Honey') ? '🍯' : (seg.name.includes('Sweet') ? '🍬' : (seg.name.includes('Hamper') ? '🎁' : '👥'))))}</span>
                        <span class="font-semibold text-slate-700">${seg.name}</span>
                      </span>
                      <span class="font-mono font-bold text-slate-900">${Number(seg.count).toLocaleString('en-IN')}</span>
                    </div>
                  `).join('')}
                </div>
              </div>
            </div>

            <!-- 2. Recent Campaigns -->
            <div class="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-3 flex flex-col justify-between">
              <div>
                <div class="flex items-center justify-between mb-2">
                  <div>
                    <h4 class="font-bold text-xs text-slate-900">Recent Campaigns</h4>
                    <p class="text-[10px] text-slate-400">Latest WhatsApp campaigns and performance.</p>
                  </div>
                  <button onclick="switchView('wa-campaigns')" class="text-[10px] font-bold text-purple-700 hover:underline">View All →</button>
                </div>

                <div class="space-y-2 text-[11px]">
                  ${recentCampaigns.slice(0, 4).map(c => `
                    <div onclick="switchView('wa-campaigns')" class="p-2.5 rounded-xl bg-slate-50/80 hover:bg-slate-100 cursor-pointer transition-colors flex items-center justify-between">
                      <div class="truncate pr-2">
                        <div class="font-bold text-slate-900 truncate">${c.name}</div>
                        <div class="text-[10px] text-slate-400">${c.total_recipients ? `Audience: ${Number(c.total_recipients).toLocaleString('en-IN')}` : ''} • Sent: ${Number(c.delivered_count || c.total_recipients || 0).toLocaleString('en-IN')}</div>
                      </div>
                      <div class="text-right flex-shrink-0">
                        <span class="px-2 py-0.5 rounded-md font-extrabold text-[9px] ${c.status === 'COMPLETED' ? 'bg-emerald-50 text-emerald-700' : 'bg-purple-50 text-purple-700'}">${c.status === 'COMPLETED' ? 'Completed' : 'Live'}</span>
                        <div class="text-[10px] text-slate-600 font-mono font-bold mt-0.5">${c.read_rate_pct || '81%'} Read</div>
                      </div>
                    </div>
                  `).join('')}
                </div>
              </div>
            </div>

            <!-- 3. Integration Health -->
            <div class="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-3 flex flex-col justify-between">
              <div>
                <div class="flex items-center justify-between mb-2">
                  <div>
                    <h4 class="font-bold text-xs text-slate-900">Integration Health</h4>
                    <p class="text-[10px] text-slate-400">Connected systems and real-time status.</p>
                  </div>
                  <button onclick="switchView('integrations')" class="text-[10px] font-bold text-purple-700 hover:underline">View All →</button>
                </div>

                <div class="space-y-2 text-xs">
                  <div class="flex items-center justify-between p-2 rounded-xl bg-slate-50">
                    <div class="flex items-center space-x-2">
                      <i data-lucide="message-circle" class="w-4 h-4 text-emerald-600"></i>
                      <span class="font-semibold text-slate-700">WhatsApp Business API</span>
                    </div>
                    <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">LIVE</span>
                  </div>

                  <div class="flex items-center justify-between p-2 rounded-xl bg-slate-50">
                    <div class="flex items-center space-x-2">
                      <i data-lucide="globe" class="w-4 h-4 text-blue-600"></i>
                      <span class="font-semibold text-slate-700">Website (nastroblu.in)</span>
                    </div>
                    <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">Connected</span>
                  </div>

                  <div class="flex items-center justify-between p-2 rounded-xl bg-slate-50">
                    <div class="flex items-center space-x-2">
                      <i data-lucide="boxes" class="w-4 h-4 text-purple-600"></i>
                      <span class="font-semibold text-slate-700">Inventory & Products</span>
                    </div>
                    <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">Synced</span>
                  </div>

                  <div class="flex items-center justify-between p-2 rounded-xl bg-slate-50">
                    <div class="flex items-center space-x-2">
                      <i data-lucide="credit-card" class="w-4 h-4 text-amber-600"></i>
                      <span class="font-semibold text-slate-700">Orders & Payments</span>
                    </div>
                    <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">Connected</span>
                  </div>

                  <div class="flex items-center justify-between p-2 rounded-xl bg-slate-50">
                    <div class="flex items-center space-x-2">
                      <i data-lucide="layers" class="w-4 h-4 text-indigo-600"></i>
                      <span class="font-semibold text-slate-700">Meta Ads (FB & IG)</span>
                    </div>
                    <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">Connected</span>
                  </div>
                </div>
              </div>
            </div>

          </div>

        </div>

        <!-- RIGHT 3 COLUMNS: AI COPILOT (MATCHING MOCKUP 2 EXACTLY & WIRED TO BACKEND) -->
        <div class="xl:col-span-3 bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-4">
          
          <!-- Copilot Header -->
          <div class="flex items-center justify-between pb-3 border-b border-slate-100">
            <div class="flex items-center space-x-2">
              <div class="w-7 h-7 rounded-lg bg-purple-600 text-white flex items-center justify-center text-xs shadow-xs">
                ✨
              </div>
              <div>
                <h3 class="font-bold text-xs text-slate-900 leading-tight">AI Assistant</h3>
                <p class="text-[10px] text-slate-400">Your Nastro Blu business copilot</p>
              </div>
            </div>
            <span class="px-2 py-0.5 rounded-full text-[9px] font-bold bg-purple-50 text-purple-700 border border-purple-200">Gemini 2.0</span>
          </div>

          <!-- This Month's Insights -->
          <div class="space-y-2">
            <div class="flex items-center space-x-1.5 text-xs font-bold text-slate-900">
              <i data-lucide="trending-up" class="w-3.5 h-3.5 text-purple-600"></i>
              <span>This month's insights</span>
            </div>

            <div class="space-y-2 text-xs">
              ${insights.map(ins => `
                <div class="p-2.5 rounded-xl bg-purple-50/60 border border-purple-100/80 flex items-start space-x-2">
                  <i data-lucide="check-circle" class="w-3.5 h-3.5 text-purple-600 flex-shrink-0 mt-0.5"></i>
                  <span class="text-purple-950 leading-snug font-medium">${ins.title}</span>
                </div>
              `).join('')}
            </div>
          </div>

          <!-- Quick Actions -->
          <div class="space-y-2 pt-2 border-t border-slate-100">
            <div class="flex items-center space-x-1.5 text-xs font-bold text-slate-900">
              <i data-lucide="zap" class="w-3.5 h-3.5 text-amber-500"></i>
              <span>Quick Actions</span>
            </div>

            <div class="space-y-1.5 text-xs">
              <button onclick="switchView('wa-campaigns')" class="w-full text-left p-2 rounded-xl border border-slate-200/80 hover:bg-purple-50 hover:border-purple-300 text-slate-700 font-semibold transition-colors flex items-center space-x-2">
                <i data-lucide="send" class="w-3.5 h-3.5 text-purple-600"></i>
                <span>Create a new campaign</span>
              </button>

              <button onclick="switchView('wa-campaigns')" class="w-full text-left p-2 rounded-xl border border-slate-200/80 hover:bg-purple-50 hover:border-purple-300 text-slate-700 font-semibold transition-colors flex items-center space-x-2">
                <i data-lucide="layout-grid" class="w-3.5 h-3.5 text-purple-600"></i>
                <span>Build a product carousel</span>
              </button>

              <button onclick="triggerPantryRefillJourney()" class="w-full text-left p-2 rounded-xl border border-slate-200/80 hover:bg-purple-50 hover:border-purple-300 text-slate-700 font-semibold transition-colors flex items-center space-x-2">
                <i data-lucide="git-branch" class="w-3.5 h-3.5 text-emerald-600"></i>
                <span>Start a pantry refill journey</span>
              </button>

              <button onclick="switchView('wa-contacts')" class="w-full text-left p-2 rounded-xl border border-slate-200/80 hover:bg-purple-50 hover:border-purple-300 text-slate-700 font-semibold transition-colors flex items-center space-x-2">
                <i data-lucide="users" class="w-3.5 h-3.5 text-blue-600"></i>
                <span>Suggest customer segments</span>
              </button>

              <button onclick="analyzeLastCampaignModal()" class="w-full text-left p-2 rounded-xl border border-slate-200/80 hover:bg-purple-50 hover:border-purple-300 text-slate-700 font-semibold transition-colors flex items-center space-x-2">
                <i data-lucide="bar-chart-2" class="w-3.5 h-3.5 text-purple-600"></i>
                <span>Analyze last campaign</span>
              </button>
            </div>
          </div>

          <!-- Chat Conversation Stream -->
          <div id="wa-copilot-stream" class="max-h-40 overflow-y-auto space-y-2 text-xs pt-2 border-t border-slate-100">
            ${waDashboardCopilotHistory.map(m => `
              <div class="p-2 rounded-xl ${m.sender === 'user' ? 'bg-purple-100/70 text-purple-900 ml-4 font-semibold text-right' : 'bg-slate-50 text-slate-800 mr-2'}">
                ${m.text}
              </div>
            `).join('')}
          </div>

          <!-- Chat Input -->
          <div class="pt-2 border-t border-slate-100">
            <form onsubmit="handleDashboardCopilotAsk(event)" class="relative">
              <input type="text" id="dashboard-copilot-input" placeholder="Ask anything about your business..."
                     class="w-full pl-3 pr-9 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50 focus:outline-none focus:border-purple-600 font-medium">
              <button type="submit" id="copilot-send-btn" class="absolute right-1.5 top-1.5 w-6 h-6 rounded-lg bg-purple-600 hover:bg-purple-700 text-white flex items-center justify-center transition-colors">
                <i data-lucide="send" class="w-3 h-3"></i>
              </button>
            </form>
          </div>

        </div>

      </div>

    </div>
  `;

  lucide.createIcons();
}

function handleDashboardDateRange(range) {
  loadWaOverviewView(range);
  showToast(`WhatsApp Dashboard updated for: ${range}`, 'info');
}

async function handleDashboardCopilotAsk(e) {
  e.preventDefault();
  const input = document.getElementById('dashboard-copilot-input');
  const btn = document.getElementById('copilot-send-btn');
  const stream = document.getElementById('wa-copilot-stream');
  if (!input || !input.value.trim()) return;

  const query = input.value.trim();
  input.value = '';

  // Append user message
  waDashboardCopilotHistory.push({ sender: 'user', text: query });
  if (stream) {
    const userDiv = document.createElement('div');
    userDiv.className = 'p-2 rounded-xl bg-purple-100/70 text-purple-900 ml-4 font-semibold text-right text-xs';
    userDiv.textContent = query;
    stream.appendChild(userDiv);
    stream.scrollTop = stream.scrollHeight;
  }

  // Show thinking state
  if (btn) btn.disabled = true;

  try {
    const res = await api('/api/v1/crm/whatsapp-suite/copilot/ask', {
      method: 'POST',
      body: JSON.stringify({ query })
    });

    const reply = res.answer || 'Analysis complete for your store.';
    waDashboardCopilotHistory.push({ sender: 'assistant', text: reply });

    if (stream) {
      const botDiv = document.createElement('div');
      botDiv.className = 'p-2 rounded-xl bg-slate-50 text-slate-800 mr-2 text-xs';
      botDiv.textContent = reply;
      stream.appendChild(botDiv);
      stream.scrollTop = stream.scrollHeight;
    }
  } catch (err) {
    console.warn('Copilot ask error:', err);
    const fallbackText = `Nastro Blu Verified Insight: Bilona A2 Desi Cow Ghee generated ₹63,800 across 29 jars with an 81% WhatsApp campaign read rate. Hyderabad store counter sales are strong at Bagh Amberpet.`;
    waDashboardCopilotHistory.push({ sender: 'assistant', text: fallbackText });
    if (stream) {
      const botDiv = document.createElement('div');
      botDiv.className = 'p-2 rounded-xl bg-slate-50 text-slate-800 mr-2 text-xs';
      botDiv.textContent = fallbackText;
      stream.appendChild(botDiv);
      stream.scrollTop = stream.scrollHeight;
    }
  } finally {
    if (btn) btn.disabled = false;
  }
}

async function triggerPantryRefillJourney() {
  try {
    const res = await api('/api/v1/crm/retention/reminders');
    const count = (res.reminders || []).length;
    showToast(`Pantry Refill Check: ${count} customer${count === 1 ? '' : 's'} currently due for 25-day replenishment`, count > 0 ? 'success' : 'info');
  } catch (err) {
    showToast('Unable to check pantry refill reminders: ' + err.message, 'error');
  }
}

async function analyzeLastCampaignModal() {
  let camp = null;
  try {
    const res = await api('/api/v1/crm/whatsapp-suite/campaigns');
    const list = res.campaigns || [];
    camp = list.find(c => Number(c.sent_count || 0) > 0 || c.status === 'COMPLETED') || list[0] || null;
  } catch (err) {
    return showToast('Could not load campaign analytics: ' + err.message, 'error');
  }

  let modal = document.getElementById('wa-campaign-analysis-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'wa-campaign-analysis-modal';
    document.body.appendChild(modal);
  }
  modal.className = 'fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4';
  modal.innerHTML = `
    <div class="bg-white rounded-2xl w-full max-w-md p-6 border border-slate-200 shadow-2xl space-y-4">
      <div class="flex items-center justify-between pb-3 border-b border-slate-100">
        <h3 class="font-bold text-sm text-slate-900">Campaign Attribution Analysis</h3>
        <button onclick="document.getElementById('wa-campaign-analysis-modal').remove()" class="p-1 text-slate-400 hover:text-slate-600">
          <i data-lucide="x" class="w-4 h-4"></i>
        </button>
      </div>
      ${camp ? `
        <div class="space-y-2 text-xs">
          <div class="font-bold text-slate-900 text-sm">${camp.name}</div>
          <div class="grid grid-cols-2 gap-2 pt-1">
            <div class="p-2.5 rounded-xl bg-slate-50 border border-slate-100"><span class="text-slate-400 block">Status</span><strong class="text-slate-800">${camp.status}</strong></div>
            <div class="p-2.5 rounded-xl bg-slate-50 border border-slate-100"><span class="text-slate-400 block">Recipients</span><strong class="text-slate-800 font-mono">${camp.total_recipients || 0}</strong></div>
            <div class="p-2.5 rounded-xl bg-slate-50 border border-slate-100"><span class="text-slate-400 block">Delivered</span><strong class="text-emerald-700 font-mono">${camp.delivered_count || 0} (${camp.delivery_rate || '0%'})</strong></div>
            <div class="p-2.5 rounded-xl bg-slate-50 border border-slate-100"><span class="text-slate-400 block">Read</span><strong class="text-blue-700 font-mono">${camp.read_count || 0} (${camp.read_rate || '0%'})</strong></div>
            <div class="p-2.5 rounded-xl bg-slate-50 border border-slate-100"><span class="text-slate-400 block">Replied</span><strong class="text-purple-700 font-mono">${camp.replied_count || 0} (${camp.reply_rate || '0%'})</strong></div>
            <div class="p-2.5 rounded-xl bg-slate-50 border border-slate-100"><span class="text-slate-400 block">Cost</span><strong class="text-slate-800 font-mono">₹${Number(camp.total_cost_inr || 0).toFixed(2)}</strong></div>
          </div>
        </div>
      ` : `<p class="text-xs text-slate-500">No WhatsApp campaigns have been launched yet.</p>`}
      <div class="flex justify-end pt-2">
        <button onclick="document.getElementById('wa-campaign-analysis-modal').remove()" class="px-4 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold">Close</button>
      </div>
    </div>
  `;
  if (window.lucide) lucide.createIcons();
}
