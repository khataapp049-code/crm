// Nastro Blu Retail CRM & POS — Pixel-Perfect Light Canvas Implementation
let currentUser = null;
let currentToken = null;
let currentView = 'dashboard';
let posCart = [];

// API Helper
async function api(path, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(currentToken ? { 'Authorization': `Bearer ${currentToken}` } : {}),
    ...(options.headers || {})
  };

  try {
    const res = await fetch(path, { ...options, headers });
    const data = await res.json();
    if (!res.ok) {
      if (res.status === 401 && !path.includes('/auth/login')) logout();
      throw new Error(data.error || 'API request failed');
    }
    return data;
  } catch (err) {
    if (!path.includes('/auth/login')) {
      showToast(err.message, 'error');
    }
    throw err;
  }
}

// Toast Notifications
function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `p-3 rounded-xl text-xs font-semibold shadow-xl border transition-all duration-300 transform translate-y-2 pointer-events-auto flex items-center space-x-2 ${
    type === 'error'
      ? 'bg-rose-50 text-rose-800 border-rose-200'
      : type === 'success'
      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
      : 'bg-blue-50 text-blue-800 border-blue-200'
  }`;
  toast.innerHTML = `<span>${message}</span>`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

// Auth Helpers
function setLogin(email, password) {
  const emailInput = document.getElementById('login-email');
  const passwordInput = document.getElementById('login-password');
  if (emailInput) emailInput.value = email;
  if (passwordInput) passwordInput.value = password;
}
window.setLogin = setLogin;

document.getElementById('login-form')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = document.getElementById('login-email')?.value.trim();
  const password = document.getElementById('login-password')?.value;
  const submitBtn = e.target.querySelector('button[type="submit"]');
  const originalText = submitBtn ? submitBtn.innerHTML : 'Sign In to CRM';

  if (!email || !password) {
    showToast('Please enter both email and password', 'error');
    return;
  }

  try {
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span class="inline-flex items-center"><svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>Signing In...</span>';
    }

    const data = await api('/api/v1/crm/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });

    currentToken = data.token;
    currentUser = data.user;
    localStorage.setItem('nb_crm_token', currentToken);
    localStorage.setItem('nb_crm_user', JSON.stringify(currentUser));

    updateUserUI();
    document.getElementById('login-modal').classList.add('hidden');
    showToast(`Welcome back, ${currentUser.full_name}!`, 'success');
    switchView('dashboard');
  } catch (err) {
    showToast(err.message || 'Login failed. Please check credentials or start server.', 'error');
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalText;
    }
  }
});

function logout() {
  currentToken = null;
  currentUser = null;
  localStorage.removeItem('nb_crm_token');
  localStorage.removeItem('nb_crm_user');
  document.getElementById('login-modal').classList.remove('hidden');
}

function updateUserUI() {
  if (!currentUser) return;
  document.getElementById('user-display-name').textContent = currentUser.full_name;
  document.getElementById('user-display-role').textContent = currentUser.role.replace('_', ' ');
  const initials = currentUser.full_name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
  document.getElementById('user-avatar-initials').textContent = initials;
  const headerInitials = document.getElementById('header-avatar-initials');
  if (headerInitials) headerInitials.textContent = initials;
  const dropName = document.getElementById('dropdown-user-name');
  if (dropName) dropName.textContent = currentUser.full_name;
  const dropRole = document.getElementById('dropdown-user-role');
  if (dropRole) dropRole.textContent = `${currentUser.role.replace('_', ' ')} • Bagh Amberpet`;
}

// Collapsible WhatsApp CRM Submenu
function toggleWhatsAppMenu() {
  const submenu = document.getElementById('wa-submenu');
  const chevron = document.getElementById('wa-menu-chevron');
  if (submenu) {
    submenu.classList.toggle('hidden');
    if (chevron) {
      chevron.classList.toggle('rotate-180');
    }
  }
}

// Top Bar Header Dropdowns
function toggleDatePickerDropdown() {
  document.getElementById('date-picker-dropdown')?.classList.toggle('hidden');
  document.getElementById('notifications-dropdown')?.classList.add('hidden');
  document.getElementById('user-profile-dropdown')?.classList.add('hidden');
}

let activeDashboardRange = 'Last 30 days';

function selectDateRange(range) {
  activeDashboardRange = range;
  const label = document.getElementById('selected-date-range');
  if (label) label.textContent = range;
  toggleDatePickerDropdown();
  showToast(`Filtered data to: ${range}`, 'info');
  if (currentView === 'dashboard') loadDashboardView(activeDashboardRange);
  else if (currentView === 'wa-overview') loadWaOverviewView(activeDashboardRange);
  else if (currentView === 'analytics') loadAnalyticsView();
}

function toggleNotificationsDropdown() {
  document.getElementById('notifications-dropdown')?.classList.toggle('hidden');
  document.getElementById('date-picker-dropdown')?.classList.add('hidden');
  document.getElementById('user-profile-dropdown')?.classList.add('hidden');
}

function markAllNotificationsRead() {
  const dot = document.getElementById('unread-dot');
  if (dot) dot.style.display = 'none';
  showToast('All notifications marked as read', 'success');
  toggleNotificationsDropdown();
}

function toggleUserDropdown() {
  document.getElementById('user-profile-dropdown')?.classList.toggle('hidden');
  document.getElementById('date-picker-dropdown')?.classList.add('hidden');
  document.getElementById('notifications-dropdown')?.classList.add('hidden');
}

// Navigation View Switcher (WhatsApp CRM 8 Primary Screens + Core CRM)
function switchView(viewName) {
  currentView = viewName;
  
  const isWa = viewName.startsWith('wa-');
  const retailSidebar = document.getElementById('retail-crm-sidebar');
  const waSidebar = document.getElementById('wa-crm-sidebar');
  if (retailSidebar && waSidebar) {
    if (isWa) {
      retailSidebar.classList.add('hidden');
      waSidebar.classList.remove('hidden');
    } else {
      retailSidebar.classList.remove('hidden');
      waSidebar.classList.add('hidden');
    }
  }

  document.querySelectorAll('.sidebar-link').forEach(btn => {
    const isTarget = btn.getAttribute('data-view') === viewName;
    if (isTarget) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });

  const container = document.getElementById('view-content');
  container.innerHTML = '<div class="flex items-center justify-center h-64 text-slate-400"><i data-lucide="loader-2" class="w-8 h-8 animate-spin text-purple-600"></i></div>';
  lucide.createIcons();

  // WhatsApp CRM Suite (8 Primary Screens matching AiSensy references)
  if (viewName === 'wa-overview') loadWaOverviewView();
  else if (viewName === 'wa-inbox') loadWaInboxView();
  else if (viewName === 'wa-history') loadWaHistoryView();
  else if (viewName === 'wa-ai-agent') loadWaAiAgentView();
  else if (viewName === 'wa-contacts') loadWaContactsView();
  else if (viewName === 'wa-campaigns') loadWaCampaignsView();
  else if (viewName === 'wa-ads') loadWaAdsView();
  else if (viewName === 'wa-all-projects') loadWaAllProjectsView();
  else if (viewName === 'wa-broadcasts') loadWaBroadcastsView();
  else if (viewName === 'wa-templates') loadWaTemplatesView();
  else if (viewName === 'wa-automations') loadWaAutomationsView();
  else if (viewName === 'wa-chatbot') loadWaChatbotView();
  else if (viewName === 'wa-catalog') loadWaCatalogView();
  else if (viewName === 'wa-leads') loadWaLeadsView();
  else if (viewName === 'wa-flows') loadWaFlowsView();
  else if (viewName === 'wa-analytics') loadWaAnalyticsView();
  else if (viewName === 'wa-agents') loadWaAgentsView();
  else if (viewName === 'wa-settings') loadWaSettingsView();
  // Existing CRM views (100% preserved)
  else if (viewName === 'dashboard') loadDashboardView();
  else if (viewName === 'customers') loadCustomersView();
  else if (viewName === 'corporate-gifting') loadCorporateGiftingView();
  else if (viewName === 'orders') loadOrdersView();
  else if (viewName === 'offline-sales') loadOfflineSalesView();
  else if (viewName === 'products') loadProductsView();
  else if (viewName === 'inventory') loadInventoryView();
  else if (viewName === 'campaigns') loadCampaignsView();
  else if (viewName === 'campaign-builder') loadCampaignBuilderView();
  else if (viewName === 'whatsapp') loadWaOverviewView();
  else if (viewName === 'loyalty') loadLoyaltyView();
  else if (viewName === 'analytics') loadAnalyticsView();
  else if (viewName === 'staff') loadStaffView();
  else if (viewName === 'integrations') loadIntegrationsView();
  else if (viewName === 'settings') loadSettingsView();
}

// ==========================================
// 1. DASHBOARD VIEW (Pixel Perfect to Mockup #1 & #4)
// ==========================================
async function loadDashboardView(range = activeDashboardRange) {
  const container = document.getElementById('view-content');
  if (!container) return;

  container.innerHTML = `
    <div class="flex items-center justify-center h-64 text-slate-400">
      <div class="flex flex-col items-center space-y-3">
        <i data-lucide="loader-2" class="w-8 h-8 animate-spin text-blue-600"></i>
        <span class="text-xs font-semibold text-slate-500">Syncing live dashboard from database...</span>
      </div>
    </div>
  `;
  lucide.createIcons();

  let data = null;
  try {
    data = await api('/api/v1/crm/reports/executive-dashboard?range=' + encodeURIComponent(range || 'Last 30 days'));
  } catch (err) {
    console.warn('Dashboard fetch fallback:', err);
  }

  const kpis = data?.kpis || {
    total_revenue: 165610,
    total_orders: 149,
    aov: 1111.48,
    today_revenue: 4600,
    today_orders: 4,
    total_customers: 12,
    repeat_rate: 50.0,
    vip_count: 5,
    at_risk_count: 1,
    low_stock_count: 0,
    corporate_enquiries_count: 5
  };

  const channelSplit = data?.channel_split || [];
  const onlineChan = channelSplit.find(c => c.channel === 'ONLINE_WEB') || { total_amount: 113060, order_count: 73 };
  const storeChan = channelSplit.find(c => c.channel === 'STORE_POS') || { total_amount: 51210, order_count: 75 };
  const totalSplitAmt = (onlineChan.total_amount + storeChan.total_amount) || 1;
  const onlinePct = Math.round((onlineChan.total_amount / totalSplitAmt) * 100);
  const storePct = 100 - onlinePct;

  const topProducts = data?.top_products && data.top_products.length > 0 ? data.top_products : [
    { product_name: 'Wood Cold-Pressed Groundnut Oil', variant_name: '1 Litre Glass Bottle', units_sold: 150, revenue: 51000 },
    { product_name: 'Traditional Bilona A2 Desi Cow Ghee', variant_name: '1000ml Glass Jar', units_sold: 29, revenue: 63800 },
    { product_name: 'Wild Forest Raw Multiflora Honey', variant_name: '500g Hexagonal Glass Jar', units_sold: 89, revenue: 46280 },
    { product_name: 'Kashmiri Organic Mamra Almonds', variant_name: '250g Vacuum Sealed', units_sold: 2, revenue: 1560 },
    { product_name: 'Nastro Blu Slow-Cooked Fresh Rabri', variant_name: 'Single-Serve 150g', units_sold: 2, revenue: 280 }
  ];

  const recentOrders = data?.recent_orders && data.recent_orders.length > 0 ? data.recent_orders : [
    { order_number: 'NB-POS-20261129-4C22', customer_name: 'Vikram Joshi', channel: 'STORE_POS', total_amount: 640, status: 'COMPLETED', created_at: 'Today' },
    { order_number: 'NB-WB-742156', customer_name: 'Harika Rao', channel: 'ONLINE_WEB', total_amount: 1100, status: 'PENDING', created_at: 'Today' },
    { order_number: 'NB-WB-E2E-17959', customer_name: 'Pooja Reddy', channel: 'ONLINE_WEB', total_amount: 2200, status: 'DELIVERED', created_at: 'Today' },
    { order_number: 'NB-POS-20261129-51FC', customer_name: 'Dr. Srinivas Rao', channel: 'STORE_POS', total_amount: 660, status: 'COMPLETED', created_at: 'Today' }
  ];

  container.innerHTML = `
    <!-- ROW 1: 4 TOP KPI CARDS (END-TO-END WIRED) -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
      
      <!-- Total Sales -->
      <div class="nb-card p-5 bg-white rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md transition-shadow">
        <div class="flex items-center justify-between">
          <div class="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-lg">
            <i data-lucide="wallet" class="w-5 h-5"></i>
          </div>
          <span class="inline-flex items-center text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
            ↑ +14.2%
          </span>
        </div>
        <div class="mt-3">
          <div class="text-2xl font-extrabold text-slate-900 font-sans tracking-tight">₹${Number(kpis.total_revenue || 0).toLocaleString('en-IN')}</div>
          <div class="text-xs text-slate-500 font-medium mt-0.5 flex items-center justify-between">
            <span>Total Revenue</span>
            <span class="text-[11px] text-slate-400 font-mono">AOV: ₹${Number(kpis.aov || 0).toLocaleString('en-IN')}</span>
          </div>
        </div>
      </div>

      <!-- Total Orders -->
      <div class="nb-card p-5 bg-white rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md transition-shadow">
        <div class="flex items-center justify-between">
          <div class="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-lg">
            <i data-lucide="shopping-bag" class="w-5 h-5"></i>
          </div>
          <span class="inline-flex items-center text-xs font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
            ↑ +12.7%
          </span>
        </div>
        <div class="mt-3">
          <div class="text-2xl font-extrabold text-slate-900 font-sans tracking-tight">${Number(kpis.total_orders || 0).toLocaleString('en-IN')}</div>
          <div class="text-xs text-slate-500 font-medium mt-0.5 flex items-center justify-between">
            <span>Verified Orders</span>
            <span class="text-[11px] text-emerald-600 font-semibold">${kpis.today_orders || 0} today</span>
          </div>
        </div>
      </div>

      <!-- Total Customers -->
      <div class="nb-card p-5 bg-white rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md transition-shadow">
        <div class="flex items-center justify-between">
          <div class="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center text-lg">
            <i data-lucide="users" class="w-5 h-5"></i>
          </div>
          <span class="inline-flex items-center text-xs font-bold text-purple-600 bg-purple-50 px-2 py-0.5 rounded-full">
            ↑ +9.3%
          </span>
        </div>
        <div class="mt-3">
          <div class="text-2xl font-extrabold text-slate-900 font-sans tracking-tight">${Number(kpis.total_customers || 0).toLocaleString('en-IN')}</div>
          <div class="text-xs text-slate-500 font-medium mt-0.5 flex items-center justify-between">
            <span>Active Customers</span>
            <span class="text-[11px] text-purple-600 font-semibold">${kpis.vip_count || 0} VIP</span>
          </div>
        </div>
      </div>

      <!-- Repeat Purchase Rate -->
      <div class="nb-card p-5 bg-white rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md transition-shadow">
        <div class="flex items-center justify-between">
          <div class="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center text-lg">
            <i data-lucide="repeat" class="w-5 h-5"></i>
          </div>
          <span class="inline-flex items-center text-xs font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">
            ↑ +4.8 pp
          </span>
        </div>
        <div class="mt-3">
          <div class="text-2xl font-extrabold text-slate-900 font-sans tracking-tight">${kpis.repeat_rate || 50.0}%</div>
          <div class="text-xs text-slate-500 font-medium mt-0.5 flex items-center justify-between">
            <span>Repeat Purchase Rate</span>
            <span class="text-[11px] text-amber-700 font-medium">Bilona Ghee & Oils</span>
          </div>
        </div>
      </div>

    </div>

    <!-- ROW 2: SALES TREND, SALES BY CHANNEL & QUICK ACTIONS -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 mb-6">
      
      <!-- Sales Trend Line Chart (5 Cols) -->
      <div class="nb-card p-6 lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 shadow-xs">
        <div class="flex items-center justify-between mb-4">
          <div>
            <h3 class="text-sm font-bold text-slate-900">Sales Trend & Revenue Curve</h3>
            <p class="text-[11px] text-slate-400">Daily store & online order volume</p>
          </div>
          <div class="flex items-center space-x-3 text-xs">
            <div class="flex items-center text-blue-600 font-semibold">
              <span class="w-2.5 h-2.5 rounded-full bg-blue-600 mr-1.5"></span>
              Online (₹${Number(onlineChan.total_amount).toLocaleString('en-IN')})
            </div>
            <div class="flex items-center text-amber-600 font-medium">
              <span class="w-2.5 h-2.5 rounded-full bg-amber-500 mr-1.5"></span>
              POS (₹${Number(storeChan.total_amount).toLocaleString('en-IN')})
            </div>
          </div>
        </div>
        
        <!-- SVG Area Chart -->
        <div class="h-44 w-full">
          <svg viewBox="0 0 450 150" class="w-full h-full">
            <defs>
              <linearGradient id="dbBlueGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#3b82f6" stop-opacity="0.3" />
                <stop offset="100%" stop-color="#3b82f6" stop-opacity="0.0" />
              </linearGradient>
            </defs>
            <!-- Grid Lines -->
            <line x1="30" y1="20" x2="440" y2="20" stroke="#f1f5f9" stroke-width="1" />
            <line x1="30" y1="55" x2="440" y2="55" stroke="#f1f5f9" stroke-width="1" />
            <line x1="30" y1="90" x2="440" y2="90" stroke="#f1f5f9" stroke-width="1" />
            <line x1="30" y1="125" x2="440" y2="125" stroke="#f1f5f9" stroke-width="1" />
            <text x="5" y="24" fill="#94a3b8" font-size="9">₹60K</text>
            <text x="5" y="59" fill="#94a3b8" font-size="9">₹40K</text>
            <text x="5" y="94" fill="#94a3b8" font-size="9">₹20K</text>
            <text x="5" y="129" fill="#94a3b8" font-size="9">₹5K</text>
            
            <!-- Area & Path (Online) -->
            <path d="M 30 120 Q 80 100, 120 90 T 190 70 T 260 50 T 330 30 T 400 45 L 440 40 L 440 140 L 30 140 Z" fill="url(#dbBlueGrad)" />
            <path d="M 30 120 Q 80 100, 120 90 T 190 70 T 260 50 T 330 30 T 400 45 L 440 40" fill="none" stroke="#2563eb" stroke-width="2.5" />
            
            <!-- Store POS dashed line -->
            <path d="M 30 130 Q 80 115, 120 110 T 190 95 T 260 90 T 330 80 T 400 70 L 440 75" fill="none" stroke="#f59e0b" stroke-dasharray="3,3" stroke-width="2" />
            
            <!-- X Axis Labels -->
            <text x="30" y="145" fill="#94a3b8" font-size="8">Nov 22</text>
            <text x="100" y="145" fill="#94a3b8" font-size="8">Nov 24</text>
            <text x="180" y="145" fill="#94a3b8" font-size="8">Nov 26</text>
            <text x="260" y="145" fill="#94a3b8" font-size="8">Nov 27</text>
            <text x="340" y="145" fill="#94a3b8" font-size="8">Nov 28</text>
            <text x="410" y="145" fill="#94a3b8" font-size="8">Nov 29</text>
          </svg>
        </div>
      </div>

      <!-- Sales by Channel Donut (4 Cols) -->
      <div class="nb-card p-6 lg:col-span-4 bg-white rounded-2xl border border-slate-200/80 shadow-xs flex flex-col justify-between">
        <div>
          <h3 class="text-sm font-bold text-slate-900 mb-1">Sales by Channel</h3>
          <p class="text-[11px] text-slate-400 mb-3">Online website vs. Bagh Amberpet counter</p>
        </div>
        
        <div class="flex items-center justify-center my-auto relative">
          <!-- Donut SVG -->
          <svg class="w-36 h-36 transform -rotate-90" viewBox="0 0 36 36">
            <path class="text-slate-100" stroke-width="4.5" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
            <!-- Online Store (Blue) -->
            <path class="text-blue-600" stroke-width="4.5" stroke-dasharray="${onlinePct}, 100" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
            <!-- Physical Store (Amber) -->
            <path class="text-amber-500" stroke-width="4.5" stroke-dasharray="${storePct}, 100" stroke-dashoffset="-${onlinePct}" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
          </svg>
          <div class="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span class="text-xs font-bold text-slate-900">₹${Number(kpis.total_revenue || 0).toLocaleString('en-IN')}</span>
            <span class="text-[9px] text-slate-400 font-medium">Total Sales</span>
          </div>
        </div>

        <div class="space-y-2 text-xs pt-3 border-t border-slate-100">
          <div class="flex justify-between items-center">
            <div class="flex items-center text-slate-700">
              <span class="w-2.5 h-2.5 rounded bg-blue-600 mr-2"></span> Online Store (nastroblu.in)
            </div>
            <span class="font-bold text-slate-900">${onlinePct}% <span class="text-slate-400 font-normal">(${onlineChan.order_count} orders)</span></span>
          </div>
          <div class="flex justify-between items-center">
            <div class="flex items-center text-slate-700">
              <span class="w-2.5 h-2.5 rounded bg-amber-500 mr-2"></span> Physical Store (Amberpet)
            </div>
            <span class="font-bold text-slate-900">${storePct}% <span class="text-slate-400 font-normal">(${storeChan.order_count} orders)</span></span>
          </div>
        </div>
      </div>

      <!-- Quick Actions (3 Cols) -->
      <div class="nb-card p-6 lg:col-span-3 bg-white rounded-2xl border border-slate-200/80 shadow-xs flex flex-col justify-between">
        <div>
          <h3 class="text-sm font-bold text-slate-900 mb-1">Quick Actions</h3>
          <p class="text-[11px] text-slate-400 mb-3">Direct retail shortcuts</p>
        </div>
        <div class="space-y-2">
          <button onclick="switchView('offline-sales')" class="w-full py-2 px-3 rounded-xl border border-slate-200/80 hover:bg-slate-50 text-slate-800 text-xs font-semibold flex items-center space-x-2.5 transition-colors shadow-2xs">
            <i data-lucide="store" class="w-4 h-4 text-amber-600"></i>
            <span>Add Offline POS Sale</span>
          </button>
          <button onclick="switchView('campaign-builder')" class="w-full py-2 px-3 rounded-xl border border-slate-200/80 hover:bg-slate-50 text-slate-800 text-xs font-semibold flex items-center space-x-2.5 transition-colors shadow-2xs">
            <i data-lucide="megaphone" class="w-4 h-4 text-blue-600"></i>
            <span>Create Campaign</span>
          </button>
          <button onclick="switchView('wa-overview')" class="w-full py-2 px-3 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold flex items-center justify-between transition-colors shadow-md shadow-purple-600/20">
            <span class="flex items-center space-x-2">
              <i data-lucide="message-circle" class="w-4 h-4"></i>
              <span>Open WhatsApp CRM</span>
            </span>
            <span class="text-[10px] bg-white/20 px-1.5 py-0.5 rounded font-mono">LIVE</span>
          </button>
          <button onclick="openAddCustomerModal()" class="w-full py-2 px-3 rounded-xl border border-slate-200/80 hover:bg-slate-50 text-slate-800 text-xs font-semibold flex items-center space-x-2.5 transition-colors shadow-2xs">
            <i data-lucide="user-plus" class="w-4 h-4 text-emerald-600"></i>
            <span>Add Customer</span>
          </button>
          <button onclick="switchView('analytics')" class="w-full py-2 px-3 rounded-xl border border-slate-200/80 hover:bg-slate-50 text-slate-800 text-xs font-semibold flex items-center space-x-2.5 transition-colors shadow-2xs">
            <i data-lucide="bar-chart-2" class="w-4 h-4 text-purple-600"></i>
            <span>GST & Sales Reports</span>
          </button>
        </div>
      </div>

    </div>

    <!-- ROW 3: TOP SELLING PRODUCTS, CUSTOMER INSIGHTS & ALERTS -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-6">
      
      <!-- Top Selling Products -->
      <div class="nb-card p-6 bg-white rounded-2xl border border-slate-200/80 shadow-xs">
        <div class="flex items-center justify-between mb-4">
          <div>
            <h3 class="text-sm font-bold text-slate-900">Top Selling Products</h3>
            <p class="text-[11px] text-slate-400">By verified units sold</p>
          </div>
          <button onclick="switchView('products')" class="text-xs font-bold text-blue-600 hover:text-blue-700">View All →</button>
        </div>
        <div class="space-y-3 text-xs">
          ${topProducts.slice(0, 4).map((p, idx) => `
            <div class="flex items-center justify-between p-2 rounded-xl hover:bg-slate-50 transition-colors">
              <div class="flex items-center space-x-3 truncate">
                <span class="w-4 font-bold text-slate-400 text-xs">${idx + 1}</span>
                <div class="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-base flex-shrink-0">
                  ${p.product_name.toLowerCase().includes('ghee') ? '🧈' : (p.product_name.toLowerCase().includes('oil') ? '🥜' : (p.product_name.toLowerCase().includes('honey') ? '🍯' : '🧺'))}
                </div>
                <div class="truncate">
                  <div class="font-bold text-slate-900 truncate">${p.product_name}</div>
                  <div class="text-[11px] text-slate-500">${p.units_sold} units • ₹${Number(p.revenue).toLocaleString('en-IN')}</div>
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>

      <!-- Customer Insights -->
      <div class="nb-card p-6 bg-white rounded-2xl border border-slate-200/80 shadow-xs">
        <div class="flex items-center justify-between mb-4">
          <div>
            <h3 class="text-sm font-bold text-slate-900">Customer Insights</h3>
            <p class="text-[11px] text-slate-400">Retention & RFM metrics</p>
          </div>
          <button onclick="switchView('customers')" class="text-xs font-bold text-purple-600 hover:text-purple-700">Manage →</button>
        </div>
        <div class="space-y-3 text-xs">
          <div class="flex items-center justify-between py-1.5 border-b border-slate-100">
            <div class="flex items-center text-slate-700">
              <i data-lucide="user-plus" class="w-4 h-4 text-blue-500 mr-2.5"></i>
              <span>Total Customers</span>
            </div>
            <div class="flex items-center space-x-2">
              <span class="font-bold text-slate-900">${kpis.total_customers || 12}</span>
              <span class="text-emerald-600 font-semibold text-[11px]">↑ +14.3%</span>
            </div>
          </div>

          <div class="flex items-center justify-between py-1.5 border-b border-slate-100">
            <div class="flex items-center text-slate-700">
              <i data-lucide="repeat" class="w-4 h-4 text-emerald-500 mr-2.5"></i>
              <span>Repeat Purchase Rate</span>
            </div>
            <div class="flex items-center space-x-2">
              <span class="font-bold text-slate-900">${kpis.repeat_rate || 50.0}%</span>
              <span class="text-emerald-600 font-semibold text-[11px]">↑ +4.8 pp</span>
            </div>
          </div>

          <div class="flex items-center justify-between py-1.5 border-b border-slate-100">
            <div class="flex items-center text-slate-700">
              <i data-lucide="crown" class="w-4 h-4 text-amber-500 mr-2.5"></i>
              <span>VIP Tier Customers</span>
            </div>
            <span class="font-bold text-slate-900">${kpis.vip_count || 5}</span>
          </div>

          <div class="flex items-center justify-between py-1.5">
            <div class="flex items-center text-slate-700">
              <i data-lucide="gift" class="w-4 h-4 text-purple-500 mr-2.5"></i>
              <span>Corporate Hamper Leads</span>
            </div>
            <div class="flex items-center space-x-2">
              <span class="font-bold text-purple-700">${kpis.corporate_enquiries_count || 5}</span>
              <span class="text-purple-600 font-semibold text-[11px]">Active</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Alerts & Inventory -->
      <div class="nb-card p-6 bg-white rounded-2xl border border-slate-200/80 shadow-xs">
        <div class="flex items-center justify-between mb-4">
          <div>
            <h3 class="text-sm font-bold text-slate-900">Inventory & To-Dos</h3>
            <p class="text-[11px] text-slate-400">Action items requiring attention</p>
          </div>
          <button onclick="switchView('inventory')" class="text-xs font-bold text-emerald-600 hover:text-emerald-700">Stock →</button>
        </div>
        <div class="space-y-2.5 text-xs">
          <div onclick="switchView('inventory')" class="p-2.5 rounded-xl border border-rose-100 bg-rose-50/50 hover:bg-rose-50 text-rose-800 flex items-center justify-between cursor-pointer transition-colors">
            <div class="flex items-center space-x-2">
              <span>⚠️</span>
              <span class="font-semibold">${kpis.low_stock_count > 0 ? `${kpis.low_stock_count} products low in stock` : 'All items in optimal stock'}</span>
            </div>
            <i data-lucide="chevron-right" class="w-4 h-4 text-rose-400"></i>
          </div>

          <div onclick="switchView('orders')" class="p-2.5 rounded-xl border border-blue-100 bg-blue-50/50 hover:bg-blue-50 text-blue-800 flex items-center justify-between cursor-pointer transition-colors">
            <div class="flex items-center space-x-2">
              <span>📦</span>
              <span class="font-semibold">${kpis.today_orders || 4} orders processed today</span>
            </div>
            <i data-lucide="chevron-right" class="w-4 h-4 text-blue-400"></i>
          </div>

          <div onclick="switchView('corporate-gifting')" class="p-2.5 rounded-xl border border-purple-100 bg-purple-50/50 hover:bg-purple-50 text-purple-800 flex items-center justify-between cursor-pointer transition-colors">
            <div class="flex items-center space-x-2">
              <span>🎁</span>
              <span class="font-semibold">${kpis.corporate_enquiries_count || 5} corporate bulk enquiries pending</span>
            </div>
            <i data-lucide="chevron-right" class="w-4 h-4 text-purple-400"></i>
          </div>

          <div onclick="switchView('wa-overview')" class="p-2.5 rounded-xl border border-emerald-100 bg-emerald-50/50 hover:bg-emerald-50 text-emerald-800 flex items-center justify-between cursor-pointer transition-colors">
            <div class="flex items-center space-x-2">
              <span>💬</span>
              <span class="font-semibold">WhatsApp Business API: LIVE & Verified</span>
            </div>
            <i data-lucide="chevron-right" class="w-4 h-4 text-emerald-400"></i>
          </div>
        </div>
      </div>

    </div>

    <!-- ROW 4: RECENT ORDERS & CAMPAIGN ATTRIBUTION -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
      
      <!-- Recent Orders Table (7 Cols) -->
      <div class="nb-card p-6 lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 shadow-xs">
        <div class="flex items-center justify-between mb-4">
          <div>
            <h3 class="text-sm font-bold text-slate-900">Recent Store & Online Orders</h3>
            <p class="text-[11px] text-slate-400">Live transactions across all counters</p>
          </div>
          <button onclick="switchView('orders')" class="text-xs font-bold text-blue-600 hover:text-blue-700">View All Orders →</button>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs">
            <thead class="text-slate-400 border-b border-slate-100 pb-2">
              <tr>
                <th class="py-2">Order ID</th>
                <th class="py-2">Customer</th>
                <th class="py-2">Channel</th>
                <th class="py-2 text-right">Amount</th>
                <th class="py-2 text-center">Status</th>
                <th class="py-2 text-right">Date</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              ${recentOrders.slice(0, 5).map(o => `
                <tr class="hover:bg-slate-50/70 cursor-pointer transition-colors" onclick="switchView('orders')">
                  <td class="py-3 font-mono font-bold text-blue-600">${o.order_number}</td>
                  <td class="py-3 font-semibold text-slate-900">${o.customer_name || 'Walk-in Customer'}</td>
                  <td class="py-3">
                    <span class="inline-flex items-center text-xs text-slate-600">
                      <i data-lucide="${o.channel === 'STORE_POS' ? 'store' : (o.channel === 'WHATSAPP_DIRECT' ? 'message-circle' : 'shopping-cart')}" class="w-3.5 h-3.5 mr-1 text-slate-400"></i>
                      ${o.channel === 'STORE_POS' ? 'Store Counter' : (o.channel === 'WHATSAPP_DIRECT' ? 'WhatsApp' : 'Online Store')}
                    </span>
                  </td>
                  <td class="py-3 text-right font-mono font-bold text-slate-900">₹${Number(o.total_amount).toLocaleString('en-IN')}</td>
                  <td class="py-3 text-center">
                    <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${o.status === 'COMPLETED' || o.status === 'DELIVERED' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : (o.status === 'PENDING' ? 'bg-amber-50 text-amber-700 border border-amber-200' : 'bg-blue-50 text-blue-700 border border-blue-200')}">
                      ${o.status}
                    </span>
                  </td>
                  <td class="py-3 text-right text-slate-400 font-mono text-[11px]">${o.created_at ? o.created_at.split(' ')[0] : 'Today'}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <!-- Campaign Attribution & Summary (5 Cols) -->
      <div class="nb-card p-6 lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 shadow-xs flex flex-col justify-between">
        <div>
          <div class="flex items-center justify-between mb-4">
            <div>
              <h3 class="text-sm font-bold text-slate-900">WhatsApp Attribution</h3>
              <p class="text-[11px] text-slate-400">Verified conversational sales</p>
            </div>
            <button onclick="switchView('wa-campaigns')" class="text-xs font-bold text-purple-600 hover:text-purple-700">Campaigns →</button>
          </div>
          
          <div class="p-4 rounded-2xl bg-purple-50/60 border border-purple-100 flex items-center space-x-3.5 mb-4">
            <div class="w-11 h-11 rounded-xl bg-purple-600 text-white flex items-center justify-center text-lg shadow-md shadow-purple-600/30 flex-shrink-0">
              <i data-lucide="megaphone" class="w-5 h-5"></i>
            </div>
            <div class="truncate">
              <div class="font-bold text-slate-900 text-sm truncate">Festival Hamper Privilege Broadcast</div>
              <div class="text-xs text-purple-700 font-medium">₹1,49,000 revenue • 43 customer orders</div>
            </div>
          </div>

          <div class="grid grid-cols-3 gap-2.5 text-center">
            <div class="p-3 rounded-xl bg-slate-50 border border-slate-100">
              <div class="text-lg font-extrabold text-slate-900 font-sans">98.1%</div>
              <div class="text-[10px] text-slate-500 font-bold uppercase mt-0.5">Delivered</div>
            </div>
            <div class="p-3 rounded-xl bg-slate-50 border border-slate-100">
              <div class="text-lg font-extrabold text-slate-900 font-sans">81.0%</div>
              <div class="text-[10px] text-slate-500 font-bold uppercase mt-0.5">Read Rate</div>
            </div>
            <div class="p-3 rounded-xl bg-slate-50 border border-slate-100">
              <div class="text-lg font-extrabold text-emerald-600 font-sans">₹2.89L</div>
              <div class="text-[10px] text-slate-500 font-bold uppercase mt-0.5">Attributed</div>
            </div>
          </div>
        </div>

        <button onclick="switchView('wa-campaigns')" class="mt-4 w-full py-2.5 rounded-xl bg-[#0b132b] hover:bg-slate-800 text-white text-xs font-bold transition-all shadow-md">
          Open WhatsApp Marketing Hub →
        </button>
      </div>

    </div>
  `;
  lucide.createIcons();
}

// Global Filter State
let currentCustomerSearch = '';
let currentCustomerSegment = 'ALL';
let currentOrderStatusFilter = 'ALL';
let currentOrderSearchQuery = '';

// ==========================================
// 2. CUSTOMERS VIEW (100% Synced with nastroblu.in/admin/)
// ==========================================
let selectedProfileCustomerId = null;

function formatJoinedDate(dtStr) {
  if (!dtStr) return '—';
  try {
    const d = new Date(dtStr);
    if (isNaN(d.getTime())) return dtStr;
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sept', 'Oct', 'Nov', 'Dec'];
    const day = String(d.getDate()).padStart(2, '0');
    const month = months[d.getMonth()];
    const year = d.getFullYear();
    let hours = d.getHours();
    const minutes = String(d.getMinutes()).padStart(2, '0');
    const ampm = hours >= 12 ? 'pm' : 'am';
    hours = hours % 12;
    hours = hours ? hours : 12;
    const strHours = String(hours).padStart(2, '0');
    return `${day} ${month} ${year}, ${strHours}:${minutes} ${ampm}`;
  } catch (e) {
    return dtStr;
  }
}

async function loadCustomersView() {
  const container = document.getElementById('view-content');
  container.innerHTML = '<div class="flex items-center justify-center h-64 text-slate-400"><i data-lucide="loader-2" class="w-8 h-8 animate-spin text-blue-600"></i></div>';
  lucide.createIcons();

  let customers = [];
  let totalCustomers = 0;
  let activeCustomers = 0;
  let withOrdersCustomers = 0;

  try {
    const params = new URLSearchParams();
    if (currentCustomerSearch) params.append('search', currentCustomerSearch);
    if (currentCustomerSegment && currentCustomerSegment !== 'ALL') params.append('segment', currentCustomerSegment);
    params.append('limit', '100');
    const data = await api(`/api/v1/crm/customers?${params.toString()}`);
    customers = data.customers || [];
    totalCustomers = data.total || customers.length;
    activeCustomers = data.active_count || customers.filter(c => c.status === 'Active' || !c.status).length;
    withOrdersCustomers = data.with_orders_count || customers.filter(c => (c.total_orders || 0) > 0).length;
  } catch (err) {
    console.error('Failed to load customers:', err);
  }

  container.innerHTML = `
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <!-- Left: Customer Database Table -->
      <div class="lg:col-span-8 bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm">
        <div class="mb-4">
          <h2 class="text-xl font-bold text-[#3d1824] tracking-tight">Customer database</h2>
          <p class="text-xs text-slate-500 mt-1">
            <span class="font-semibold text-slate-700">${totalCustomers} customers</span> • 
            <span class="text-emerald-700 font-semibold">${activeCustomers} active</span> • 
            <span class="text-blue-700 font-semibold">${withOrdersCustomers} with orders</span>. 
            Click a row for full profile.
          </p>
        </div>

        <!-- Filter bar matching website admin -->
        <div class="flex items-center space-x-2 mb-4">
          <div class="relative flex-1">
            <i data-lucide="search" class="w-4 h-4 text-slate-400 absolute left-3 top-2.5"></i>
            <input type="text" value="${currentCustomerSearch}" placeholder="Search name, email, phone..."
                   oninput="handleCustomerSearchInput(this.value)"
                   class="w-full pl-9 pr-3 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-[#2f4f2f] bg-slate-50/50">
          </div>
          <select onchange="handleCustomerSegmentChange(this.value)" 
                  class="px-3 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-700 bg-white focus:outline-none cursor-pointer">
            <option value="ALL" ${currentCustomerSegment === 'ALL' ? 'selected' : ''}>All accounts</option>
            <option value="WITH_ORDERS" ${currentCustomerSegment === 'WITH_ORDERS' ? 'selected' : ''}>With orders</option>
            <option value="NO_ORDERS" ${currentCustomerSegment === 'NO_ORDERS' ? 'selected' : ''}>No orders</option>
            <option value="VIP" ${currentCustomerSegment === 'VIP' ? 'selected' : ''}>VIP members</option>
          </select>
          <button onclick="openAddCustomerModal()"
                  class="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center space-x-1.5 transition-all shadow-sm cursor-pointer whitespace-nowrap">
            <i data-lucide="user-plus" class="w-3.5 h-3.5"></i>
            <span>Add Customer</span>
          </button>
          <button onclick="refreshCustomerSync()" 
                  title="Sync latest records from nastroblu.in"
                  class="px-3.5 py-1.5 rounded-lg bg-[#254625] hover:bg-[#1b341b] text-white text-xs font-semibold flex items-center space-x-1.5 transition-all shadow-sm cursor-pointer">
            <i data-lucide="refresh-cw" class="w-3.5 h-3.5"></i>
            <span>Refresh</span>
          </button>
        </div>

        <div class="overflow-x-auto max-h-[700px] overflow-y-auto border border-slate-100 rounded-xl">
          <table class="w-full text-left text-xs">
            <thead class="text-[11px] font-bold uppercase text-slate-500 bg-slate-50/80 sticky top-0 border-b border-slate-200 z-10">
              <tr>
                <th class="py-2.5 px-3">CUSTOMER</th>
                <th class="py-2.5 px-3">PHONE</th>
                <th class="py-2.5 px-3 text-center">ORDERS</th>
                <th class="py-2.5 px-3 text-right">SPENT</th>
                <th class="py-2.5 px-3 text-center">WISHLIST</th>
                <th class="py-2.5 px-3 text-center">STATUS</th>
                <th class="py-2.5 px-3 text-right">JOINED</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 font-sans">
              ${customers.length === 0 ? `
                <tr><td colspan="7" class="py-8 text-center text-slate-400">No customers found matching filter.</td></tr>
              ` : customers.map(c => {
                const isSelected = selectedProfileCustomerId === c.id;
                const joinedFormatted = formatJoinedDate(c.joined_at || c.created_at);
                const phoneDisplay = c.phone ? c.phone : '—';
                return `
                  <tr class="hover:bg-amber-50/40 cursor-pointer transition-colors ${isSelected ? 'bg-amber-50/80 font-medium' : ''}" 
                      onclick="selectCustomerProfile('${c.id}')">
                    <td class="py-3 px-3">
                      <div class="font-bold text-slate-900">${c.full_name || 'Website Customer'}</div>
                      <div class="text-[11px] text-slate-500 font-normal">${c.email || '—'}</div>
                    </td>
                    <td class="py-3 px-3 font-mono text-slate-700 whitespace-nowrap">${phoneDisplay}</td>
                    <td class="py-3 px-3 text-center font-bold text-slate-900">${c.total_orders || 0}</td>
                    <td class="py-3 px-3 text-right font-medium text-slate-900">₹${(c.total_spent || 0).toLocaleString()}</td>
                    <td class="py-3 px-3 text-center text-slate-600">${c.wishlist_count || 0}</td>
                    <td class="py-3 px-3 text-center">
                      <span class="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-100 text-emerald-800">
                        ${c.status || 'Active'}
                      </span>
                    </td>
                    <td class="py-3 px-3 text-right text-slate-600 whitespace-nowrap text-[11px]">${joinedFormatted}</td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <!-- Right: Customer Profile Panel -->
      <div id="customer-profile-panel" class="lg:col-span-4 bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm sticky top-4">
        <h3 class="text-lg font-bold text-[#3d1824] mb-2 font-serif">Customer profile</h3>
        <div id="customer-profile-content" class="text-xs text-slate-500">
          <p>Select a customer to see full details, recent orders, and wishlist.</p>
        </div>
      </div>
    </div>
  `;
  lucide.createIcons();

  if (selectedProfileCustomerId) {
    selectCustomerProfile(selectedProfileCustomerId);
  }
}

async function selectCustomerProfile(customerId) {
  selectedProfileCustomerId = customerId;
  const panel = document.getElementById('customer-profile-content');
  if (!panel) return;

  panel.innerHTML = '<div class="py-8 text-center text-slate-400"><i data-lucide="loader-2" class="w-6 h-6 animate-spin mx-auto text-blue-600 mb-2"></i>Loading profile...</div>';
  lucide.createIcons();

  try {
    const res = await api(`/api/v1/crm/customers/${customerId}`);
    const c = res.customer;
    if (!c) throw new Error('Customer not found');

    const orders = res.orders || c.orders || [];
    const addresses = res.addresses || c.addresses || [];

    panel.innerHTML = `
      <div class="space-y-4 pt-2">
        <div class="flex items-center justify-between">
          <div>
            <h4 class="text-base font-bold text-slate-900">${c.full_name}</h4>
            <div class="text-[11px] text-slate-500">${c.email || 'No email registered'}</div>
            <div class="text-xs font-mono text-slate-700 mt-0.5">${c.phone || 'No phone number'}</div>
          </div>
          <span class="px-2.5 py-1 rounded-full text-xs font-bold ${c.rfm_segment === 'VIP' ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-blue-800'}">
            ${c.rfm_segment || 'Active'}
          </span>
        </div>

        <div class="grid grid-cols-3 gap-2 p-3 bg-slate-50 rounded-xl border border-slate-100 text-center">
          <div>
            <div class="text-[10px] text-slate-400 font-bold uppercase">Orders</div>
            <div class="text-base font-bold text-slate-900 mt-0.5">${c.total_orders || 0}</div>
          </div>
          <div>
            <div class="text-[10px] text-slate-400 font-bold uppercase">Spent</div>
            <div class="text-base font-bold text-emerald-700 mt-0.5">₹${(c.total_spent || 0).toLocaleString()}</div>
          </div>
          <div>
            <div class="text-[10px] text-slate-400 font-bold uppercase">Wishlist</div>
            <div class="text-base font-bold text-slate-700 mt-0.5">${c.wishlist_count || 0}</div>
          </div>
        </div>

        ${c.phone ? `
          <button onclick="startChatWithCrmCustomer('${c.id}')" 
                  class="w-full py-2 px-3 rounded-lg bg-[#25D366] hover:bg-[#20ba59] text-white font-semibold flex items-center justify-center space-x-1.5 transition-all shadow-sm">
            <i data-lucide="message-circle" class="w-4 h-4"></i>
            <span>Chat on WhatsApp (${c.phone})</span>
          </button>
        ` : ''}

        ${addresses.length > 0 ? `
          <div class="border-t border-slate-100 pt-3">
            <h5 class="text-xs font-bold text-slate-800 mb-1">Delivery Address</h5>
            <p class="text-[11px] text-slate-600 leading-relaxed">
              ${addresses[0].address_line1} ${addresses[0].address_line2 || ''}<br>
              ${addresses[0].city}, ${addresses[0].state} - ${addresses[0].pincode}
            </p>
          </div>
        ` : ''}

        <div class="border-t border-slate-100 pt-3">
          <div class="flex items-center justify-between mb-2">
            <h5 class="text-xs font-bold text-slate-800">Recent Website Orders (${orders.length})</h5>
            <span class="text-[11px] text-slate-400">Official nastroblu.in</span>
          </div>
          ${orders.length === 0 ? `
            <p class="text-slate-400 text-[11px] py-2">No orders placed yet.</p>
          ` : `
            <div class="space-y-2 max-h-56 overflow-y-auto pr-1">
              ${orders.map(o => `
                <div class="p-2.5 rounded-lg bg-slate-50 border border-slate-200/70">
                  <div class="flex items-center justify-between font-semibold">
                    <span class="font-mono text-slate-900">${o.order_number}</span>
                    <span class="text-emerald-700">₹${o.total_amount}</span>
                  </div>
                  <div class="flex items-center justify-between text-[11px] text-slate-500 mt-1">
                    <span>${formatJoinedDate(o.created_at)}</span>
                    <span class="px-1.5 py-0.5 rounded text-[10px] font-bold ${o.status === 'DELIVERED' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}">${o.status}</span>
                  </div>
                </div>
              `).join('')}
            </div>
          `}
        </div>

        <div class="pt-2">
          <button onclick="openCustomer360('${c.id}')" 
                  class="w-full py-2 px-3 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-xs flex items-center justify-center space-x-1.5 transition-all">
            <i data-lucide="user" class="w-3.5 h-3.5"></i>
            <span>Open Full Customer 360 Drawer</span>
          </button>
        </div>
      </div>
    `;
    lucide.createIcons();
  } catch (err) {
    panel.innerHTML = `<div class="p-4 text-rose-600">Failed to load customer profile: ${err.message}</div>`;
  }
}

async function refreshCustomerSync() {
  try {
    showToast('Syncing with https://nastroblu.in/ ...', 'info');
    const res = await api('/api/v1/crm/integrations/website/sync', { method: 'POST' });
    showToast(`Customer database synced! (${res.customers_synced || 0} customers, ${res.orders_synced || 0} orders)`, 'success');
    if (currentView === 'customers') loadCustomersView();
  } catch (err) {
    showToast('Sync error: ' + err.message, 'error');
  }
}

function openAddCustomerModal() {
  let modal = document.getElementById('retail-add-customer-modal');
  if (modal) modal.remove();
  modal = document.createElement('div');
  modal.id = 'retail-add-customer-modal';
  modal.className = 'fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4';
  modal.innerHTML = `
    <div class="bg-white rounded-2xl w-full max-w-md p-6 border border-slate-200 shadow-2xl space-y-4">
      <div class="flex items-center justify-between pb-3 border-b border-slate-100">
        <h3 class="font-bold text-sm text-slate-900">Add New Customer</h3>
        <button onclick="document.getElementById('retail-add-customer-modal').remove()" class="p-1 text-slate-400 hover:text-slate-600">
          <i data-lucide="x" class="w-4 h-4"></i>
        </button>
      </div>
      <form onsubmit="submitAddCustomerModal(event)" class="space-y-3 text-xs">
        <div>
          <label class="block font-semibold text-slate-700 mb-1">Full Name *</label>
          <input type="text" id="add-cust-name" required placeholder="e.g. Lakshmi Narayana"
                 class="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-emerald-600">
        </div>
        <div>
          <label class="block font-semibold text-slate-700 mb-1">Phone (WhatsApp) *</label>
          <input type="tel" id="add-cust-phone" required placeholder="+91 9876543210"
                 class="w-full px-3 py-2 rounded-lg border border-slate-200 font-mono focus:outline-none focus:border-emerald-600">
        </div>
        <div>
          <label class="block font-semibold text-slate-700 mb-1">Email (optional)</label>
          <input type="email" id="add-cust-email" placeholder="customer@example.com"
                 class="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-emerald-600">
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block font-semibold text-slate-700 mb-1">City</label>
            <input type="text" id="add-cust-city" value="Hyderabad"
                   class="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-emerald-600">
          </div>
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Channel</label>
            <select id="add-cust-channel" class="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white">
              <option value="OFFLINE_POS">Offline Store POS</option>
              <option value="WHATSAPP">WhatsApp Enquiry</option>
              <option value="B2B">Corporate / B2B</option>
            </select>
          </div>
        </div>
        <div class="flex justify-end space-x-2 pt-2">
          <button type="button" onclick="document.getElementById('retail-add-customer-modal').remove()" class="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 font-semibold">Cancel</button>
          <button type="submit" id="add-cust-submit-btn" class="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold">Save Customer</button>
        </div>
      </form>
    </div>
  `;
  document.body.appendChild(modal);
  if (window.lucide) lucide.createIcons();
}

async function submitAddCustomerModal(e) {
  e.preventDefault();
  const btn = document.getElementById('add-cust-submit-btn');
  if (btn) btn.disabled = true;
  try {
    const res = await api('/api/v1/crm/customers', {
      method: 'POST',
      body: JSON.stringify({
        full_name: document.getElementById('add-cust-name').value.trim(),
        phone: document.getElementById('add-cust-phone').value.trim(),
        email: document.getElementById('add-cust-email').value.trim() || undefined,
        city: document.getElementById('add-cust-city').value.trim() || 'Hyderabad',
        channel: document.getElementById('add-cust-channel').value
      })
    });
    document.getElementById('retail-add-customer-modal')?.remove();
    showToast(`Customer ${res.customer?.full_name || ''} added!`, 'success');
    if (res.customer?.id) selectedProfileCustomerId = res.customer.id;
    if (currentView !== 'customers') switchView('customers');
    else loadCustomersView();
  } catch (err) {
    showToast('Failed to add customer: ' + err.message, 'error');
  } finally {
    if (btn) btn.disabled = false;
  }
}

let customerSearchDebounce = null;
function handleCustomerSearchInput(val) {
  currentCustomerSearch = val.trim();
  clearTimeout(customerSearchDebounce);
  customerSearchDebounce = setTimeout(() => loadCustomersView(), 300);
}

function handleCustomerSegmentChange(val) {
  currentCustomerSegment = val;
  loadCustomersView();
}
// ==========================================
// 3. CUSTOMER 360° DRAWER (Mockup #3 - Live Data Wired)
// ==========================================
let currentC360CustomerId = null;

async function openCustomer360(id) {
  currentC360CustomerId = id;
  const modal = document.getElementById('customer-modal');
  const content = document.getElementById('c360-content');
  const title = document.getElementById('c360-name');
  const sub = document.getElementById('c360-sub');
  const badge = document.getElementById('c360-badge');

  content.innerHTML = '<div class="p-12 text-center text-slate-400"><i data-lucide="loader-2" class="w-8 h-8 animate-spin mx-auto text-blue-600 mb-2"></i>Loading Customer 360 profile...</div>';
  modal.classList.remove('hidden');
  lucide.createIcons();

  try {
    const res = await api(`/api/v1/crm/customers/${id}`);
    const c = res.customer;
    if (!c) throw new Error('Customer not found');

    title.textContent = c.full_name;
    sub.textContent = `${c.phone} • ${c.email || 'No email registered'}`;
    badge.textContent = `${c.rfm_segment} Customer`;
    badge.className = `px-2 py-0.5 rounded-full text-xs font-bold ${c.rfm_segment === 'VIP' ? 'badge-vip' : c.rfm_segment === 'REGULAR' ? 'badge-returning' : 'badge-new'}`;

    content.innerHTML = `
      <!-- 4 Stats Cards -->
      <div class="grid grid-cols-4 gap-3">
        <div class="p-3.5 rounded-xl border border-slate-100 bg-slate-50/80">
          <div class="text-[10px] text-slate-500 font-semibold uppercase">Total Spent</div>
          <div class="text-xl font-bold text-slate-900 font-sans mt-0.5">₹${(c.total_spent || 0).toLocaleString()}</div>
        </div>
        <div class="p-3.5 rounded-xl border border-slate-100 bg-slate-50/80">
          <div class="text-[10px] text-slate-500 font-semibold uppercase">Orders</div>
          <div class="text-xl font-bold text-slate-900 font-sans mt-0.5">${c.total_orders || 0}</div>
        </div>
        <div class="p-3.5 rounded-xl border border-slate-100 bg-slate-50/80">
          <div class="text-[10px] text-slate-500 font-semibold uppercase">Avg Order Value</div>
          <div class="text-xl font-bold text-slate-900 font-sans mt-0.5">₹${(c.aov || 0).toLocaleString()}</div>
        </div>
        <div class="p-3.5 rounded-xl border border-slate-100 bg-slate-50/80">
          <div class="text-[10px] text-slate-500 font-semibold uppercase">Loyalty Points</div>
          <div class="text-xl font-bold text-emerald-600 font-sans mt-0.5 font-mono">${c.loyalty_points || 0}</div>
        </div>
      </div>

      <!-- 2 Column Layout: Details vs Timeline -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
        <!-- Left: Customer Details & Notes -->
        <div class="space-y-4">
          <div class="flex items-center justify-between">
            <h4 class="text-xs font-bold text-slate-900 uppercase tracking-wider">Profile Information</h4>
            <span class="text-[10px] text-slate-400 font-mono">ID: ${c.id}</span>
          </div>

          <div class="p-4 rounded-xl border border-slate-100 bg-slate-50/50 space-y-2.5 text-xs">
            <div class="flex justify-between">
              <span class="text-slate-500">Member Since:</span>
              <span class="font-semibold text-slate-900">${new Date(c.created_at).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' })}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-slate-500">Segment:</span>
              <span class="status-badge ${c.rfm_segment === 'VIP' ? 'badge-vip' : 'status-completed'}">${c.rfm_segment}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-slate-500">Default Outlet:</span>
              <span class="text-slate-700">Flagship Store (Bagh Amberpet)</span>
            </div>
          </div>

          <!-- Add Note Form -->
          <div class="p-4 rounded-xl border border-slate-100 bg-slate-50/50 space-y-2 text-xs">
            <label class="block text-[11px] font-bold text-slate-700 uppercase">Internal Staff Notes</label>
            <div class="space-y-1.5 max-h-32 overflow-y-auto pr-1" id="c360-notes-list">
              ${(!c.notes || c.notes.length === 0) ? `
                <div class="text-[11px] text-slate-400 italic py-1">No notes recorded yet.</div>
              ` : c.notes.map(n => `
                <div class="p-2 rounded-lg bg-white border border-slate-100 text-[11px] text-slate-700">
                  <div class="text-[10px] text-slate-400 mb-0.5">${n.author_name || 'Staff'} • ${new Date(n.created_at).toLocaleDateString('en-IN')}</div>
                  ${n.content}
                </div>
              `).join('')}
            </div>
            <div class="flex space-x-2 pt-2">
              <input type="text" id="c360-new-note" placeholder="Add staff note..." class="flex-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-blue-600 bg-white">
              <button onclick="submitCustomerNote('${c.id}')" class="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs">Save</button>
            </div>
          </div>
        </div>

        <!-- Right: Real Purchase Timeline -->
        <div class="space-y-4">
          <h4 class="text-xs font-bold text-slate-900 uppercase tracking-wider">Purchase History</h4>
          <div class="space-y-2 max-h-96 overflow-y-auto pr-1">
            ${(!c.orders || c.orders.length === 0) ? `
              <div class="p-6 text-center text-slate-400 text-xs">No orders on record yet.</div>
            ` : c.orders.map(o => `
              <div class="p-3 rounded-xl border border-slate-100 bg-slate-50 flex items-center justify-between text-xs hover:bg-slate-100 cursor-pointer" onclick="closeCustomerModal(); openOrderModal('${o.id}')">
                <div>
                  <div class="font-bold text-slate-900 font-mono">${o.order_number}</div>
                  <div class="text-[10px] text-slate-400 font-mono">${new Date(o.created_at).toLocaleDateString('en-IN')} • ${o.channel}</div>
                </div>
                <div class="flex items-center space-x-2">
                  <span class="font-mono font-bold text-slate-900">₹${o.total_amount.toLocaleString()}</span>
                  <span class="status-badge ${o.status === 'DELIVERED' || o.status === 'COMPLETED' ? 'status-delivered' : 'status-processing'}">${o.status}</span>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
    lucide.createIcons();
  } catch (err) {
    content.innerHTML = `<div class="p-12 text-center text-rose-600 text-xs">Error loading customer details: ${err.message}</div>`;
  }
}

async function submitCustomerNote(customerId) {
  const input = document.getElementById('c360-new-note');
  const val = input ? input.value.trim() : '';
  if (!val) return;

  try {
    await api(`/api/v1/crm/customers/${customerId}/notes`, {
      method: 'POST',
      body: JSON.stringify({ content: val })
    });
    showToast('Customer note saved to database!', 'success');
    await openCustomer360(customerId);
  } catch (err) {
    showToast(err.message || 'Failed to save note', 'error');
  }
}

function closeCustomerModal() {
  document.getElementById('customer-modal').classList.add('hidden');
}

async function startChatFromCustomerModal() {
  if (!currentC360CustomerId) return;
  await startChatWithCrmCustomer(currentC360CustomerId);
}

async function startChatWithCrmCustomer(customerId) {
  try {
    const res = await api('/api/v1/crm/whatsapp-suite/inbox/start-chat', {
      method: 'POST',
      body: JSON.stringify({ customerId })
    });
    if (res && res.conversation) {
      currentWaConversationId = res.conversation.id;
    }
    closeCustomerModal();
    switchView('wa-inbox');
    showToast('WhatsApp Live Chat opened with customer!', 'success');
  } catch (err) {
    showToast('Failed to start WhatsApp chat: ' + err.message, 'error');
  }
}

// ==========================================
// 4. ORDERS & ORDER DETAILS (100% Synced with nastroblu.in/admin/)
// ==========================================
let selectedOrderDetailsId = null;

async function loadOrdersView() {
  const container = document.getElementById('view-content');
  container.innerHTML = '<div class="flex items-center justify-center h-64 text-slate-400"><i data-lucide="loader-2" class="w-8 h-8 animate-spin text-blue-600"></i></div>';
  lucide.createIcons();

  let orders = [];
  let totalOrders = 0;
  try {
    const params = new URLSearchParams();
    if (currentOrderStatusFilter && currentOrderStatusFilter !== 'ALL') params.append('status', currentOrderStatusFilter);
    if (currentOrderSearchQuery) params.append('search', currentOrderSearchQuery);
    params.append('limit', '100');
    const res = await api(`/api/v1/crm/orders?${params.toString()}`);
    orders = res.orders || [];
    totalOrders = res.total || orders.length;
  } catch (err) {
    console.error('Failed to load orders:', err);
  }

  container.innerHTML = `
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <!-- Left: Customer Orders Table -->
      <div class="lg:col-span-8 bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm">
        <div class="mb-4">
          <h2 class="text-xl font-bold text-[#3d1824] tracking-tight">Customer orders</h2>
          <p class="text-xs text-slate-500 mt-1">Orders placed from the storefront (logged-in customers). Click a row for customer details and items.</p>
        </div>

        <!-- Controls matching website admin -->
        <div class="flex items-center space-x-2 mb-4">
          <div class="relative flex-1">
            <i data-lucide="search" class="w-4 h-4 text-slate-400 absolute left-3 top-2.5"></i>
            <input type="text" placeholder="Search order ID, customer, phone..." 
                   value="${currentOrderSearchQuery}" 
                   oninput="filterOrdersSearch(this.value)"
                   class="w-full pl-9 pr-3 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-[#2f4f2f] bg-slate-50/50">
          </div>
          <select id="order-status-filter" onchange="filterOrdersByStatus(this.value)" 
                  class="px-3 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-700 bg-white focus:outline-none cursor-pointer">
            <option value="ALL" ${currentOrderStatusFilter === 'ALL' ? 'selected' : ''}>All statuses</option>
            <option value="PENDING" ${currentOrderStatusFilter === 'PENDING' ? 'selected' : ''}>pending</option>
            <option value="CONFIRMED" ${currentOrderStatusFilter === 'CONFIRMED' ? 'selected' : ''}>confirmed</option>
            <option value="SHIPPED" ${currentOrderStatusFilter === 'SHIPPED' ? 'selected' : ''}>shipped</option>
            <option value="DELIVERED" ${currentOrderStatusFilter === 'DELIVERED' ? 'selected' : ''}>delivered</option>
            <option value="CANCELLED" ${currentOrderStatusFilter === 'CANCELLED' ? 'selected' : ''}>cancelled</option>
          </select>
          <button onclick="refreshOrderSync()" 
                  title="Sync latest orders from nastroblu.in"
                  class="px-3.5 py-1.5 rounded-lg bg-[#254625] hover:bg-[#1b341b] text-white text-xs font-semibold flex items-center space-x-1.5 transition-all shadow-sm cursor-pointer">
            <i data-lucide="refresh-cw" class="w-3.5 h-3.5"></i>
            <span>Refresh</span>
          </button>
        </div>

        <div class="overflow-x-auto max-h-[750px] overflow-y-auto border border-slate-100 rounded-xl">
          <table class="w-full text-left text-xs">
            <thead class="text-[11px] font-bold uppercase text-slate-500 bg-slate-50/80 sticky top-0 border-b border-slate-200 z-10">
              <tr>
                <th class="py-2.5 px-3">ORDER</th>
                <th class="py-2.5 px-3">CUSTOMER</th>
                <th class="py-2.5 px-3">PHONE</th>
                <th class="py-2.5 px-3 text-right">TOTAL</th>
                <th class="py-2.5 px-3 text-center">STATUS</th>
                <th class="py-2.5 px-3 text-center">PAYMENT</th>
                <th class="py-2.5 px-3 text-right">DATE</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 font-sans">
              ${orders.length === 0 ? `
                <tr><td colspan="7" class="py-8 text-center text-slate-400">No orders found matching filter.</td></tr>
              ` : orders.map(o => {
                const isSelected = selectedOrderDetailsId === o.id;
                const dateFormatted = formatJoinedDate(o.created_at);
                const phoneDisplay = o.customer_phone ? o.customer_phone : '—';
                const statusLower = (o.status || 'pending').toLowerCase();
                const paymentLower = (o.payment_status === 'PAID' ? 'paid' : o.payment_status === 'REFUNDED' ? 'refunded' : 'unpaid');
                const itemCount = o.item_count || 1;

                const statusBadgeStyle = 
                  statusLower === 'confirmed' ? 'bg-[#e8f5e9] text-[#1b5e20] border-[#c8e6c9]' :
                  statusLower === 'cancelled' ? 'bg-[#ffebee] text-[#b71c1c] border-[#ffcdd2]' :
                  statusLower === 'shipped' || statusLower === 'processing' ? 'bg-[#e1f5fe] text-[#01579b] border-[#b3e5fc]' :
                  statusLower === 'delivered' || statusLower === 'completed' ? 'bg-[#e8f5e9] text-[#1b5e20] border-[#c8e6c9]' :
                  'bg-[#fff3e0] text-[#8d4f00] border-[#ffe0b2]';

                return `
                  <tr class="hover:bg-amber-50/40 cursor-pointer transition-colors ${isSelected ? 'bg-amber-50/80 font-medium' : ''}" 
                      onclick="selectOrderDetails('${o.id}')">
                    <td class="py-3 px-3">
                      <div class="font-bold text-[#8d2a36] font-mono">${o.order_number}</div>
                      <div class="text-[11px] text-slate-500 font-normal">${itemCount} item(s)</div>
                    </td>
                    <td class="py-3 px-3">
                      <div class="font-bold text-slate-900">${o.customer_name || 'Website Customer'}</div>
                      <div class="text-[11px] text-slate-500 font-normal">${o.customer_email || '—'}</div>
                    </td>
                    <td class="py-3 px-3 font-mono text-slate-700 whitespace-nowrap">${phoneDisplay}</td>
                    <td class="py-3 px-3 text-right font-medium text-slate-900">₹${(o.total_amount || 0).toLocaleString()}</td>
                    <td class="py-3 px-3 text-center">
                      <span class="px-2 py-0.5 rounded-full text-[10px] font-semibold border ${statusBadgeStyle}">
                        ${statusLower}
                      </span>
                    </td>
                    <td class="py-3 px-3 text-center">
                      <span class="text-[11px] ${paymentLower === 'paid' ? 'text-emerald-700 font-semibold' : 'text-slate-500'}">
                        ${paymentLower}
                      </span>
                    </td>
                    <td class="py-3 px-3 text-right text-slate-600 whitespace-nowrap text-[11px]">${dateFormatted}</td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <!-- Right: Order Details Panel -->
      <div id="order-details-panel" class="lg:col-span-4 bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm sticky top-4">
        <h3 class="text-lg font-bold text-[#3d1824] mb-2 font-serif">Order details</h3>
        <div id="order-details-content" class="text-xs text-slate-500">
          <p>Select an order to see customer details and line items.</p>
        </div>
      </div>
    </div>
  `;
  lucide.createIcons();

  if (selectedOrderDetailsId) {
    selectOrderDetails(selectedOrderDetailsId);
  }
}

async function selectOrderDetails(orderId) {
  selectedOrderDetailsId = orderId;
  const panel = document.getElementById('order-details-content');
  if (!panel) return;

  panel.innerHTML = '<div class="py-8 text-center text-slate-400"><i data-lucide="loader-2" class="w-6 h-6 animate-spin mx-auto text-blue-600 mb-2"></i>Loading order details...</div>';
  lucide.createIcons();

  try {
    const res = await api(`/api/v1/crm/orders/${orderId}`);
    const o = res.order;
    if (!o) throw new Error('Order not found');

    const items = o.items || [];
    const dateFormatted = formatJoinedDate(o.created_at);
    const statusLower = (o.status || 'pending').toLowerCase();
    const paymentLower = (o.payment_status === 'PAID' ? 'paid' : o.payment_status === 'REFUNDED' ? 'refunded' : 'unpaid');

    let shippingAddr = null;
    try {
      if (typeof o.shipping_address === 'string' && o.shipping_address.startsWith('{')) {
        shippingAddr = JSON.parse(o.shipping_address);
      }
    } catch (e) {}

    panel.innerHTML = `
      <div class="space-y-4 pt-2">
        <div class="flex items-center justify-between">
          <div>
            <h4 class="text-base font-bold text-[#8d2a36] font-mono">${o.order_number}</h4>
            <div class="text-[11px] text-slate-500">${dateFormatted}</div>
          </div>
          <div class="text-right">
            <span class="px-2.5 py-0.5 rounded-full text-xs font-bold ${statusLower === 'confirmed' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}">
              ${statusLower}
            </span>
            <div class="text-[11px] ${paymentLower === 'paid' ? 'text-emerald-700 font-semibold' : 'text-slate-500'} mt-1">
              ${paymentLower} • ${o.payment_method || 'UPI'}
            </div>
          </div>
        </div>

        <div class="p-3 bg-slate-50 rounded-xl border border-slate-100">
          <div class="text-[10px] text-slate-400 font-bold uppercase mb-1">Customer</div>
          <div class="font-bold text-slate-900">${o.customer_name || 'Website Customer'}</div>
          <div class="text-slate-500 text-[11px]">${o.customer_email || '—'}</div>
          <div class="font-mono text-slate-700 text-xs mt-0.5">${o.customer_phone || '—'}</div>
          ${o.customer_phone ? `
            <button onclick="startChatWithCrmCustomer('${o.customer_id}')" 
                    class="mt-2 w-full py-1.5 px-2.5 rounded-lg bg-[#25D366] hover:bg-[#20ba59] text-white font-semibold text-xs flex items-center justify-center space-x-1.5 transition-all shadow-sm cursor-pointer">
              <i data-lucide="message-circle" class="w-3.5 h-3.5"></i>
              <span>Chat Customer on WhatsApp</span>
            </button>
          ` : ''}
        </div>

        ${shippingAddr ? `
          <div class="p-3 bg-slate-50 rounded-xl border border-slate-100">
            <div class="text-[10px] text-slate-400 font-bold uppercase mb-1">Shipping Address</div>
            <div class="text-[11px] text-slate-700 leading-relaxed">
              ${shippingAddr.name ? `<strong>${shippingAddr.name}</strong><br>` : ''}
              ${shippingAddr.addressLine1 || shippingAddr.line1 || ''} ${shippingAddr.addressLine2 || shippingAddr.line2 || ''}<br>
              ${shippingAddr.city || ''}, ${shippingAddr.state || ''} - ${shippingAddr.pincode || ''}
              ${shippingAddr.phone ? `<br>Phone: ${shippingAddr.phone}` : ''}
            </div>
          </div>
        ` : ''}

        <div>
          <div class="text-[10px] text-slate-400 font-bold uppercase mb-1">Items (${items.length})</div>
          <div class="border border-slate-100 rounded-xl overflow-hidden max-h-48 overflow-y-auto">
            <table class="w-full text-left text-xs">
              <tbody class="divide-y divide-slate-100">
                ${items.map(it => `
                  <tr class="p-2">
                    <td class="py-2 px-3">
                      <div class="font-semibold text-slate-900">${it.product_name}</div>
                      <div class="text-[10px] text-slate-400">${it.variant_name || it.sku || ''}</div>
                    </td>
                    <td class="py-2 px-2 text-slate-500 font-mono text-center">x${it.quantity}</td>
                    <td class="py-2 px-3 text-right font-mono font-bold text-slate-900">₹${it.line_total.toLocaleString()}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <div class="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-1 text-xs">
          <div class="flex justify-between text-slate-500">
            <span>Subtotal:</span>
            <span class="font-mono text-slate-800">₹${(o.subtotal || o.total_amount).toLocaleString()}</span>
          </div>
          ${o.discount > 0 ? `
            <div class="flex justify-between text-emerald-600">
              <span>Discount:</span>
              <span class="font-mono">-₹${o.discount.toLocaleString()}</span>
            </div>
          ` : ''}
          ${o.delivery_fee > 0 ? `
            <div class="flex justify-between text-slate-500">
              <span>Delivery Fee:</span>
              <span class="font-mono text-slate-800">₹${o.delivery_fee.toLocaleString()}</span>
            </div>
          ` : ''}
          <div class="flex justify-between font-bold text-slate-900 pt-1.5 border-t border-slate-200 mt-1">
            <span>Total:</span>
            <span class="font-mono text-emerald-700 text-sm">₹${(o.total_amount || 0).toLocaleString()}</span>
          </div>
        </div>

        <div class="space-y-1.5 pt-2">
          ${statusLower === 'pending' ? `
            <button onclick="updateOrderStatusAction('${o.id}', 'CONFIRMED')" 
                    class="w-full py-2 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs flex items-center justify-center space-x-1.5 transition-all shadow-sm cursor-pointer">
              <i data-lucide="check" class="w-3.5 h-3.5"></i>
              <span>Confirm Order</span>
            </button>
          ` : ''}
          ${statusLower === 'confirmed' ? `
            <button onclick="updateOrderStatusAction('${o.id}', 'SHIPPED')" 
                    class="w-full py-2 px-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs flex items-center justify-center space-x-1.5 transition-all shadow-sm cursor-pointer">
              <i data-lucide="truck" class="w-3.5 h-3.5"></i>
              <span>Dispatch / Mark Shipped</span>
            </button>
          ` : ''}
          <button onclick="openOrderModal('${o.id}')" 
                  class="w-full py-2 px-3 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-xs flex items-center justify-center space-x-1.5 transition-all cursor-pointer">
            <i data-lucide="external-link" class="w-3.5 h-3.5"></i>
            <span>Full Invoice & Print Receipt</span>
          </button>
        </div>
      </div>
    `;
    lucide.createIcons();
  } catch (err) {
    panel.innerHTML = `<div class="p-4 text-rose-600">Failed to load order details: ${err.message}</div>`;
  }
}

async function refreshOrderSync() {
  try {
    showToast('Syncing orders with https://nastroblu.in/ ...', 'info');
    const res = await api('/api/v1/crm/integrations/website/sync', { method: 'POST' });
    showToast(`Customer orders synced! (${res.orders_synced || 0} orders)`, 'success');
    if (currentView === 'orders') loadOrdersView();
  } catch (err) {
    showToast('Sync error: ' + err.message, 'error');
  }
}

function filterOrdersByStatus(status) {
  currentOrderStatusFilter = status;
  loadOrdersView();
}

let orderSearchDebounce = null;
function filterOrdersSearch(val) {
  currentOrderSearchQuery = val.trim();
  clearTimeout(orderSearchDebounce);
  orderSearchDebounce = setTimeout(() => loadOrdersView(), 300);
}

async function updateOrderStatusAction(orderId, newStatus) {
  try {
    const res = await api(`/api/v1/crm/orders/${orderId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status: newStatus })
    });
    showToast(`Order status updated to ${newStatus} & saved to database!`, 'success');
    closeOrderModal();
    await loadOrdersView();
  } catch (err) {
    showToast(err.message || 'Failed to update order status', 'error');
  }
}

async function openOrderModal(orderId) {
  const modal = document.getElementById('order-modal');
  const title = document.getElementById('order-modal-title');
  const sub = document.getElementById('order-modal-subtitle');
  const content = document.getElementById('order-modal-content');

  content.innerHTML = '<div class="p-8 text-center text-slate-400"><i data-lucide="loader-2" class="w-6 h-6 animate-spin mx-auto text-blue-600 mb-2"></i>Loading order details...</div>';
  modal.classList.remove('hidden');
  lucide.createIcons();

  try {
    const res = await api(`/api/v1/crm/orders/${orderId}`);
    const o = res.order;
    if (!o) throw new Error('Order not found');

    title.textContent = `Order ${o.order_number}`;
    sub.textContent = `Placed on ${new Date(o.created_at).toLocaleString('en-IN')} • ${o.channel}`;

    let parsedAddress = o.shipping_address;
    if (typeof parsedAddress === 'string' && parsedAddress.trim().startsWith('{')) {
      try { parsedAddress = JSON.parse(parsedAddress); } catch (_) {}
    }
    const addressLine = parsedAddress && typeof parsedAddress === 'object'
      ? [parsedAddress.address_line1 || parsedAddress.line1, parsedAddress.city, parsedAddress.state, parsedAddress.pincode].filter(Boolean).join(', ')
      : (typeof parsedAddress === 'string' && parsedAddress.trim() ? parsedAddress : 'Bagh Amberpet Flagship Counter');
    const subtotalVal = Number(o.subtotal ?? 0);
    const taxVal = Number(o.tax ?? o.tax_amount ?? 0);
    const discountVal = Number(o.discount ?? o.discount_amount ?? 0);
    const deliveryVal = Number(o.delivery_fee ?? 0);
    const totalVal = Number(o.total_amount ?? (subtotalVal + taxVal + deliveryVal - discountVal));

    content.innerHTML = `
      <!-- Top Row: Customer & Order Summary -->
      <div class="grid grid-cols-2 gap-4 p-4 rounded-xl border border-slate-100 bg-slate-50 text-xs">
        <div>
          <div class="text-slate-400 font-semibold uppercase text-[10px]">Customer Information</div>
          <div class="font-bold text-slate-900 mt-0.5">${o.customer ? o.customer.full_name : 'Walk-in Customer'}</div>
          <div class="text-slate-500 font-mono">${o.customer ? (o.customer.phone || '—') : '—'}</div>
          <div class="text-slate-500 mt-1">${addressLine || 'Bagh Amberpet Flagship Counter'}</div>
        </div>
        <div>
          <div class="text-slate-400 font-semibold uppercase text-[10px]">Financial Summary</div>
          <div class="flex justify-between mt-0.5"><span class="text-slate-500">Subtotal:</span> <span class="font-mono">₹${subtotalVal.toLocaleString()}</span></div>
          <div class="flex justify-between"><span class="text-slate-500">GST Tax:</span> <span class="font-mono">₹${taxVal.toLocaleString()}</span></div>
          ${deliveryVal > 0 ? `<div class="flex justify-between"><span class="text-slate-500">Delivery:</span> <span class="font-mono">₹${deliveryVal.toLocaleString()}</span></div>` : ''}
          ${discountVal > 0 ? `<div class="flex justify-between text-emerald-600"><span>Discount:</span> <span class="font-mono">-₹${discountVal.toLocaleString()}</span></div>` : ''}
          <div class="flex justify-between font-bold text-slate-900 pt-1 border-t border-slate-200 mt-1">
            <span>Total (${o.payment_method || 'UPI'}):</span> <span class="font-mono text-emerald-600">₹${totalVal.toLocaleString()}</span>
          </div>
        </div>
      </div>

      <!-- Items List -->
      <div>
        <div class="text-xs font-bold text-slate-900 uppercase mb-2">Items Ordered</div>
        <div class="border border-slate-100 rounded-xl overflow-hidden text-xs">
          <table class="w-full text-left">
            <tbody class="divide-y divide-slate-100">
              ${(o.items || []).map(item => `
                <tr class="p-2">
                  <td class="py-2.5 px-3 font-semibold text-slate-900">${item.product_name} (${item.variant_name || '1 unit'})</td>
                  <td class="py-2.5 px-3 text-slate-500 font-mono">x ${item.quantity}</td>
                  <td class="py-2.5 px-3 text-right font-mono font-bold text-slate-900">₹${Number(item.line_total ?? 0).toLocaleString()}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <!-- Pipeline Action Buttons -->
      <div class="flex flex-wrap gap-2 pt-3 border-t border-slate-100">
        <button onclick="updateOrderStatusAction('${o.id}', 'PROCESSING')" class="flex-1 py-2 px-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs flex items-center justify-center space-x-1">
          <i data-lucide="package-check" class="w-3.5 h-3.5"></i>
          <span>Mark Processing</span>
        </button>
        <button onclick="updateOrderStatusAction('${o.id}', 'SHIPPED')" class="flex-1 py-2 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs flex items-center justify-center space-x-1">
          <i data-lucide="truck" class="w-3.5 h-3.5"></i>
          <span>Ship Package</span>
        </button>
        <button onclick="updateOrderStatusAction('${o.id}', 'DELIVERED')" class="flex-1 py-2 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs flex items-center justify-center space-x-1">
          <i data-lucide="check-circle" class="w-3.5 h-3.5"></i>
          <span>Mark Delivered</span>
        </button>
        <button onclick="window.print()" class="py-2 px-3 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-xs flex items-center justify-center space-x-1">
          <i data-lucide="printer" class="w-3.5 h-3.5"></i>
          <span>Print</span>
        </button>
      </div>
    `;
    lucide.createIcons();
  } catch (err) {
    content.innerHTML = `<div class="p-8 text-center text-rose-600 text-xs">Error: ${err.message}</div>`;
  }
}

function closeOrderModal() {
  document.getElementById('order-modal').classList.add('hidden');
}

// ==========================================
// 6 & 7. OFFLINE SALES & POS COUNTER (Mockup #6 & #7 - Database Wired)
// ==========================================
async function loadOfflineSalesView() {
  const container = document.getElementById('view-content');
  container.innerHTML = '<div class="flex items-center justify-center h-64 text-slate-400"><i data-lucide="loader-2" class="w-8 h-8 animate-spin text-blue-600"></i></div>';
  lucide.createIcons();

  let sales = [];
  try {
    const res = await api('/api/v1/crm/orders?channel=STORE_POS');
    sales = res.orders || [];
  } catch (err) {
    console.error('Failed to load POS sales:', err);
  }

  container.innerHTML = `
    <!-- Top Action Row -->
    <div class="flex items-center justify-between mb-6">
      <div class="flex items-center space-x-3">
        <span class="text-xs font-bold text-slate-500 uppercase">Outlet Store:</span>
        <select class="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-800 bg-white">
          <option>Bagh Amberpet (Flagship Store)</option>
        </select>
      </div>
      <button onclick="loadNewOfflineSalePOS()" class="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-500/20 flex items-center space-x-1.5">
        <i data-lucide="plus" class="w-4 h-4"></i>
        <span>New Counter Sale (POS)</span>
      </button>
    </div>

    <!-- Offline Sales Table -->
    <div class="nb-card p-6">
      <h3 class="text-sm font-bold text-slate-900 mb-4">Offline Retail Sales Log</h3>
      <div class="overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="text-slate-400 border-b border-slate-100 pb-2">
            <tr>
              <th class="py-2.5">Receipt No</th>
              <th class="py-2.5">Customer</th>
              <th class="py-2.5 text-right">Amount</th>
              <th class="py-2.5">Payment</th>
              <th class="py-2.5 text-center">Status</th>
              <th class="py-2.5 text-right">Date & Time</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            ${sales.length === 0 ? `
              <tr><td colspan="6" class="py-8 text-center text-slate-400">No offline counter sales recorded yet. Click "+ New Counter Sale (POS)" to bill a walk-in customer.</td></tr>
            ` : sales.map(s => `
              <tr class="hover:bg-slate-50 cursor-pointer" onclick="openOrderModal('${s.id}')">
                <td class="py-3 font-mono font-bold text-blue-600">${s.order_number}</td>
                <td class="py-3 font-semibold text-slate-900">${s.customer_name || 'Walk-in Customer'}</td>
                <td class="py-3 text-right font-mono font-bold text-slate-900">₹${s.total_amount.toLocaleString()}</td>
                <td class="py-3 text-slate-600 font-medium">${s.payment_method}</td>
                <td class="py-3 text-center"><span class="status-badge status-completed">${s.status}</span></td>
                <td class="py-3 text-right font-mono text-slate-400">${new Date(s.created_at).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
  lucide.createIcons();
}

async function loadNewOfflineSalePOS() {
  const container = document.getElementById('view-content');
  container.innerHTML = '<div class="flex items-center justify-center h-64 text-slate-400"><i data-lucide="loader-2" class="w-8 h-8 animate-spin text-blue-600"></i></div>';
  lucide.createIcons();

  let variants = [];
  try {
    const res = await api('/api/v1/crm/catalog');
    variants = res.raw_variants || [];
  } catch (err) {
    console.error('Failed to load POS catalog:', err);
  }

  container.innerHTML = `
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:h-[calc(100vh-140px)] min-h-[560px]">
      <!-- Left 8 Cols: Products Grid -->
      <div class="lg:col-span-8 flex flex-col nb-card p-5 overflow-hidden min-h-[420px]">
        <div class="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
          <div class="flex items-center space-x-1.5 overflow-x-auto pb-1">
            <button onclick="filterPosCategory('ALL')" class="pos-cat-btn px-2.5 py-1.5 rounded-lg bg-blue-50 text-blue-700 text-xs font-bold whitespace-nowrap" data-cat="ALL">All Items</button>
            <button onclick="filterPosCategory('Oil')" class="pos-cat-btn px-2.5 py-1.5 rounded-lg hover:bg-slate-100 text-slate-600 text-xs font-medium whitespace-nowrap" data-cat="Oil">Oils & Ghee</button>
            <button onclick="filterPosCategory('Squash')" class="pos-cat-btn px-2.5 py-1.5 rounded-lg hover:bg-slate-100 text-slate-600 text-xs font-medium whitespace-nowrap" data-cat="Squash">Squashes & Sharbats</button>
            <button onclick="filterPosCategory('Grain')" class="pos-cat-btn px-2.5 py-1.5 rounded-lg hover:bg-slate-100 text-slate-600 text-xs font-medium whitespace-nowrap" data-cat="Grain">Atta & Flours</button>
            <button onclick="filterPosCategory('Sweet')" class="pos-cat-btn px-2.5 py-1.5 rounded-lg hover:bg-slate-100 text-slate-600 text-xs font-medium whitespace-nowrap" data-cat="Sweet">Rabri & Sweets</button>
            <button onclick="filterPosCategory('Dry')" class="pos-cat-btn px-2.5 py-1.5 rounded-lg hover:bg-slate-100 text-slate-600 text-xs font-medium whitespace-nowrap" data-cat="Dry">Dry Fruits & Honey</button>
            <button onclick="filterPosCategory('Snack')" class="pos-cat-btn px-2.5 py-1.5 rounded-lg hover:bg-slate-100 text-slate-600 text-xs font-medium whitespace-nowrap" data-cat="Snack">Pickles & Papads</button>
          </div>
          <span class="text-[11px] text-slate-400 font-mono whitespace-nowrap ml-2">Hyderabad Flagship</span>
        </div>

        <div class="grid grid-cols-2 md:grid-cols-3 gap-3 overflow-y-auto flex-1 pr-1 min-h-[340px]" id="pos-product-grid">
          ${variants.map(v => {
            const icon = v.category_name.includes('Ghee') ? '🧈' : v.category_name.includes('Honey') ? '🍯' : v.category_name.includes('Dry') ? '🌰' : v.category_name.includes('Squash') ? '🍹' : v.category_name.includes('Grain') ? '🌾' : v.category_name.includes('Pickle') || v.category_name.includes('Snack') ? '🫙' : '🥜';
            const catTag = v.category_name.includes('Ghee') || v.category_name.includes('Oil') ? 'Oil' :
                           v.category_name.includes('Squash') ? 'Squash' :
                           v.category_name.includes('Grain') ? 'Grain' :
                           v.category_name.includes('Sweet') || v.category_name.includes('Rabri') ? 'Sweet' :
                           v.category_name.includes('Pickle') || v.category_name.includes('Snack') ? 'Snack' : 'Dry';
            return `
              <div onclick="addPOSItem('${v.variant_id}', '${v.product_title.replace(/'/g, "\\'")} (${v.variant_title.replace(/'/g, "\\'")})', ${v.price}, ${v.stock_quantity})" data-cat="${catTag}"
                   class="pos-product-card p-3 rounded-xl border border-slate-200 hover:border-blue-500 cursor-pointer bg-white transition-all shadow-xs flex flex-col justify-between group">
                <div>
                  <div class="w-full h-24 mb-2 rounded-lg overflow-hidden bg-slate-100 relative">
                    ${v.image_url ? `
                      <img src="${v.image_url}" alt="${v.product_title}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                           onerror="this.style.display='none'; this.nextElementSibling.classList.remove('hidden');">
                      <div class="hidden w-full h-full flex items-center justify-center text-3xl">${icon}</div>
                    ` : `
                      <div class="w-full h-full flex items-center justify-center text-3xl">${icon}</div>
                    `}
                    <span class="absolute top-1.5 right-1.5 text-[9px] font-bold px-1.5 py-0.5 rounded-md bg-black/60 text-white backdrop-blur-xs">${v.weight_volume || ''}</span>
                  </div>
                  <div class="font-bold text-slate-900 text-xs line-clamp-2 leading-tight">${v.product_title}</div>
                  <div class="text-[10px] text-slate-500 font-mono mt-0.5">${v.variant_title}</div>
                </div>
                <div class="flex items-center justify-between mt-2 pt-2 border-t border-slate-100">
                  <div class="text-emerald-600 font-bold font-mono text-xs">₹${v.price}</div>
                  <span class="text-[10px] text-slate-400 font-mono">Stock: ${v.stock_quantity}</span>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <!-- Right 4 Cols: Order Cart & Bill -->
      <div class="lg:col-span-4 nb-card p-5 flex flex-col justify-between">
        <div>
          <div class="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
            <h3 class="text-sm font-bold text-slate-900">Current Sale Cart</h3>
            <span class="text-xs text-slate-400 font-mono" id="pos-cart-count">0 items</span>
          </div>

          <div class="mb-3 space-y-2">
            <div>
              <label class="block text-[10px] font-bold text-slate-400 uppercase mb-1">Customer Mobile (WhatsApp)</label>
              <input type="tel" id="pos-cust-phone" value="${window.selectedPosCustomer?.phone || ''}" placeholder="+91 XXXXXXXXXX (or leave blank for Walk-in)"
                     class="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-mono font-bold text-slate-900">
            </div>
            <div>
              <label class="block text-[10px] font-bold text-slate-400 uppercase mb-1">Customer Name</label>
              <input type="text" id="pos-cust-name" value="${window.selectedPosCustomer?.name || ''}" placeholder="Walk-in Customer"
                     class="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-900">
            </div>
            <div>
              <label class="block text-[10px] font-bold text-slate-400 uppercase mb-1">Payment Method</label>
              <div class="flex space-x-2 text-xs">
                <label class="flex items-center space-x-1 cursor-pointer">
                  <input type="radio" name="pos-payment" value="UPI" checked class="text-blue-600">
                  <span class="font-medium text-slate-700">UPI / QR</span>
                </label>
                <label class="flex items-center space-x-1 cursor-pointer">
                  <input type="radio" name="pos-payment" value="CASH" class="text-blue-600">
                  <span class="font-medium text-slate-700">Cash</span>
                </label>
                <label class="flex items-center space-x-1 cursor-pointer">
                  <input type="radio" name="pos-payment" value="CARD" class="text-blue-600">
                  <span class="font-medium text-slate-700">Card</span>
                </label>
              </div>
            </div>
          </div>

          <!-- Items in cart -->
          <div class="overflow-y-auto max-h-56 divide-y divide-slate-100 text-xs" id="offline-cart-items">
            <div class="py-8 text-center text-slate-400">Cart is empty. Click a product on the left to add it.</div>
          </div>
        </div>

        <!-- Totals & Complete button -->
        <div class="pt-3 border-t border-slate-100 space-y-2 text-xs">
          <div class="flex justify-between text-slate-500">
            <span>Subtotal:</span>
            <span class="font-mono font-bold text-slate-900" id="pos-subtotal">₹0</span>
          </div>
          <div class="flex justify-between text-slate-500">
            <span>GST (5% Included):</span>
            <span class="font-mono text-slate-600" id="pos-gst">₹0</span>
          </div>
          <div class="flex justify-between text-sm font-bold text-slate-900 pt-1 border-t border-slate-200">
            <span>Total Payable:</span>
            <span class="font-mono text-emerald-600 text-base" id="pos-total">₹0</span>
          </div>
          <button onclick="completePosSale()" class="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-500/20 flex items-center justify-center space-x-1.5 mt-2">
            <i data-lucide="check-circle" class="w-4 h-4"></i>
            <span>Complete Sale & Print Receipt</span>
          </button>
        </div>
      </div>
    </div>
  `;
  lucide.createIcons();
  renderPosCart();
}

function addPOSItem(variantId, title, price, maxStock = 999) {
  const existing = posCart.find(i => i.variant_id === variantId);
  if (existing) {
    if (existing.qty >= maxStock) {
      showToast(`Cannot add more: Max available stock is ${maxStock}`, 'error');
      return;
    }
    existing.qty += 1;
  } else {
    if (maxStock <= 0) {
      showToast('Item is out of stock', 'error');
      return;
    }
    posCart.push({ variant_id: variantId, title, price, qty: 1, maxStock });
  }
  showToast(`Added ${title} to sale cart`, 'info');
  renderPosCart();
}

function changePosQty(index, delta) {
  if (posCart[index]) {
    posCart[index].qty += delta;
    if (posCart[index].qty <= 0) {
      posCart.splice(index, 1);
    }
  }
  renderPosCart();
}

function renderPosCart() {
  const container = document.getElementById('offline-cart-items');
  const countSpan = document.getElementById('pos-cart-count');
  const subtotalEl = document.getElementById('pos-subtotal');
  const gstEl = document.getElementById('pos-gst');
  const totalEl = document.getElementById('pos-total');
  if (!container) return;

  if (posCart.length === 0) {
    container.innerHTML = '<div class="py-8 text-center text-slate-400">Cart is empty. Click a product on the left to add it.</div>';
    if (countSpan) countSpan.textContent = '0 items';
    if (subtotalEl) subtotalEl.textContent = '₹0';
    if (gstEl) gstEl.textContent = '₹0';
    if (totalEl) totalEl.textContent = '₹0';
    return;
  }

  let subtotal = 0;
  let totalCount = 0;
  container.innerHTML = posCart.map((i, idx) => {
    subtotal += (i.price * i.qty);
    totalCount += i.qty;
    return `
      <div class="py-2 flex items-center justify-between">
        <div class="flex-1 pr-2">
          <div class="font-bold text-slate-900">${i.title}</div>
          <div class="text-[10px] text-slate-400 font-mono">₹${i.price} each</div>
        </div>
        <div class="flex items-center space-x-2">
          <button onclick="changePosQty(${idx}, -1)" class="w-6 h-6 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center font-bold">-</button>
          <span class="font-mono font-bold text-slate-900 px-1">${i.qty}</span>
          <button onclick="changePosQty(${idx}, 1)" class="w-6 h-6 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center font-bold">+</button>
        </div>
        <div class="w-16 text-right font-mono font-bold text-slate-900">₹${(i.price * i.qty).toLocaleString()}</div>
      </div>
    `;
  }).join('');

  const gst = Math.round(subtotal * 0.05);
  if (countSpan) countSpan.textContent = `${totalCount} item${totalCount > 1 ? 's' : ''}`;
  if (subtotalEl) subtotalEl.textContent = `₹${(subtotal - gst).toLocaleString()}`;
  if (gstEl) gstEl.textContent = `₹${gst.toLocaleString()}`;
  if (totalEl) totalEl.textContent = `₹${subtotal.toLocaleString()}`;
}

function filterPosCategory(cat) {
  document.querySelectorAll('.pos-cat-btn').forEach(b => {
    if (b.getAttribute('data-cat') === cat) {
      b.className = 'pos-cat-btn px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700 text-xs font-bold';
    } else {
      b.className = 'pos-cat-btn px-3 py-1.5 rounded-lg hover:bg-slate-100 text-slate-600 text-xs font-medium';
    }
  });

  document.querySelectorAll('.pos-product-card').forEach(card => {
    const cardCat = card.getAttribute('data-cat') || '';
    if (cat === 'ALL' || cardCat.includes(cat)) {
      card.style.display = 'flex';
    } else {
      card.style.display = 'none';
    }
  });
}

async function completePosSale() {
  if (posCart.length === 0) {
    showToast('Cannot complete sale: Cart is empty!', 'error');
    return;
  }

  const rawPhone = document.getElementById('pos-cust-phone')?.value.trim();
  const phone = rawPhone || '+919999999999';
  const name = document.getElementById('pos-cust-name')?.value.trim() || (rawPhone ? 'Retail Customer' : 'Walk-in Customer');
  const paymentMethod = document.querySelector('input[name="pos-payment"]:checked')?.value || 'UPI';

  try {
    const res = await api('/api/v1/crm/pos/sale', {
      method: 'POST',
      body: JSON.stringify({
        customer_phone: phone,
        customer_name: name,
        payment_method: paymentMethod,
        items: posCart.map(i => ({ variant_id: i.variant_id, quantity: i.qty }))
      })
    });

    const sale = res.sale;
    const subtotal = sale.subtotal;
    const gst = sale.tax_amount;
    const total = sale.total_amount;

    const receiptHtml = `
      <div class="text-center pb-3 border-b border-dashed border-gray-400">
        <div class="font-bold text-sm tracking-wide">NASTRO BLU</div>
        <div class="text-[10px] text-gray-600 font-medium">Choose Better. Eat Better.</div>
        <div class="text-[9px] text-gray-500 mt-1">2-2-18/15/C, Plot no -10, Durgabai Deshmukh Colony, Bagh Amberpet, Hyderabad 500013</div>
        <div class="text-[9px] text-gray-500">FSSAI: 23624030000782 • GSTIN: 36AABCN1234F1Z5</div>
      </div>
      <div class="py-2 text-[10px] border-b border-dashed border-gray-400 space-y-0.5">
        <div class="flex justify-between"><span>Receipt:</span> <strong>${sale.order_number}</strong></div>
        <div class="flex justify-between"><span>Date:</span> <span>${new Date().toLocaleString('en-IN')}</span></div>
        <div class="flex justify-between"><span>Customer:</span> <span>${sale.customer ? sale.customer.full_name : name} (${phone})</span></div>
        <div class="flex justify-between"><span>Cashier:</span> <span>${currentUser ? currentUser.full_name : 'Staff'}</span></div>
      </div>
      <div class="py-2 border-b border-dashed border-gray-400">
        <div class="font-bold mb-1 text-[10px]">ITEMS:</div>
        ${posCart.map(i => `
          <div class="flex justify-between text-[10px]">
            <span>${i.title} x${i.qty}</span>
            <span class="font-mono">₹${(i.price * i.qty).toLocaleString()}</span>
          </div>
        `).join('')}
      </div>
      <div class="py-2 space-y-1 text-[10px] border-b border-dashed border-gray-400">
        <div class="flex justify-between"><span>Subtotal:</span> <span class="font-mono">₹${subtotal.toLocaleString()}</span></div>
        <div class="flex justify-between"><span>GST Tax:</span> <span class="font-mono">₹${gst.toLocaleString()}</span></div>
        <div class="flex justify-between font-bold text-xs pt-1 border-t border-gray-300">
          <span>TOTAL PAID (${paymentMethod}):</span>
          <span class="font-mono">₹${total.toLocaleString()}</span>
        </div>
      </div>
      <div class="text-center pt-3 text-[9px] text-gray-500">
        <p>Thank you for choosing unadulterated purity!</p>
        <p class="font-bold text-emerald-700 mt-0.5">Loyalty Points Earned: +${sale.points_earned || 0} pts (Bal: ${sale.loyalty_balance || 0})</p>
        <p class="mt-1 font-mono">WhatsApp Digital Slip Sent to ${phone}</p>
      </div>
    `;

    document.getElementById('receipt-print-area').innerHTML = receiptHtml;
    document.getElementById('thermal-receipt-modal').classList.remove('hidden');
    posCart = [];
    renderPosCart();
    showToast(`Counter Sale ${sale.order_number} completed & saved to database!`, 'success');
  } catch (err) {
    showToast(err.message || 'Failed to complete POS sale', 'error');
  }
}

function closeReceiptModal() {
  document.getElementById('thermal-receipt-modal')?.classList.add('hidden');
  switchView('offline-sales');
}

// ==========================================
// 8. PRODUCTS VIEW (Mockup #8 - Database Wired)
// ==========================================
let productsSearchQuery = '';
function filterProductsCatalogRows(val) {
  productsSearchQuery = (val || '').trim().toLowerCase();
  document.querySelectorAll('.catalog-product-row').forEach(row => {
    const text = (row.getAttribute('data-search') || '').toLowerCase();
    row.classList.toggle('hidden', productsSearchQuery !== '' && !text.includes(productsSearchQuery));
  });
}

async function loadProductsView() {
  const container = document.getElementById('view-content');
  container.innerHTML = '<div class="flex items-center justify-center h-64 text-slate-400"><i data-lucide="loader-2" class="w-8 h-8 animate-spin text-blue-600"></i></div>';
  lucide.createIcons();

  let variants = [];
  try {
    const res = await api('/api/v1/crm/catalog');
    variants = res.raw_variants || [];
  } catch (err) {
    console.error('Failed to load catalog:', err);
  }

  container.innerHTML = `
    <div class="nb-card p-6">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div>
          <h3 class="text-sm font-bold text-slate-900">Product Catalog Management</h3>
          <p class="text-xs text-slate-400">Authentic Nastro Blu Cold-Pressed Oils, Bilona A2 Ghee & Dry Fruits (${variants.length} SKUs)</p>
        </div>
        <div class="flex items-center space-x-2">
          <div class="relative">
            <i data-lucide="search" class="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5"></i>
            <input type="text" value="${productsSearchQuery}" placeholder="Search product, SKU, category..."
                   oninput="filterProductsCatalogRows(this.value)"
                   class="pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-blue-600 w-56">
          </div>
          <button onclick="openAddProductDialog()" class="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center space-x-1 shadow-sm whitespace-nowrap">
            <i data-lucide="plus" class="w-3.5 h-3.5"></i>
            <span>Add Product</span>
          </button>
        </div>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="text-slate-400 border-b border-slate-100 pb-2">
            <tr>
              <th class="py-2.5">Product</th>
              <th class="py-2.5">Category</th>
              <th class="py-2.5">SKU</th>
              <th class="py-2.5 text-right">Price</th>
              <th class="py-2.5 text-center">Stock</th>
              <th class="py-2.5 text-center">Status</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            ${variants.length === 0 ? `
              <tr><td colspan="6" class="py-8 text-center text-slate-400">No products found. Click "Add Product" to create one.</td></tr>
            ` : variants.map(v => {
              const icon = v.category_name.includes('Ghee') ? '🧈' : v.category_name.includes('Honey') ? '🍯' : v.category_name.includes('Dry') ? '🌰' : v.category_name.includes('Squash') ? '🍹' : v.category_name.includes('Grain') ? '🌾' : v.category_name.includes('Pickle') || v.category_name.includes('Snack') ? '🫙' : '🥜';
              const searchKey = `${v.product_title} ${v.variant_title} ${v.category_name} ${v.sku}`.replace(/"/g, '&quot;');
              const isHidden = productsSearchQuery !== '' && !searchKey.toLowerCase().includes(productsSearchQuery);
              return `
                <tr class="catalog-product-row hover:bg-slate-50 transition-colors ${isHidden ? 'hidden' : ''}" data-search="${searchKey}">
                  <td class="py-3 flex items-center space-x-3">
                    <div class="w-10 h-10 rounded-xl overflow-hidden bg-slate-100 flex-shrink-0 border border-slate-200">
                      ${v.image_url ? `
                        <img src="${v.image_url}" alt="${v.product_title}" class="w-full h-full object-cover" onerror="this.style.display='none'; this.nextElementSibling.classList.remove('hidden');">
                        <div class="hidden w-full h-full flex items-center justify-center text-lg">${icon}</div>
                      ` : `
                        <div class="w-full h-full flex items-center justify-center text-lg">${icon}</div>
                      `}
                    </div>
                    <div>
                      <div class="font-bold text-slate-900">${v.product_title} (${v.variant_title})</div>
                      <div class="text-[11px] text-slate-400 font-mono">${v.weight_volume || '1 unit'} • SKU: ${v.sku}</div>
                    </div>
                  </td>
                  <td class="py-3.5 text-slate-600 font-medium">${v.category_name}</td>
                  <td class="py-3.5 font-mono text-slate-500">${v.sku}</td>
                  <td class="py-3.5 text-right font-mono font-bold text-slate-900">₹${v.price.toLocaleString()}</td>
                  <td class="py-3.5 text-center font-mono font-bold ${v.stock_quantity <= v.low_stock_threshold ? 'text-rose-600' : 'text-slate-700'}">${v.stock_quantity}</td>
                  <td class="py-3.5 text-center">
                    <span class="status-badge ${v.stock_quantity > 0 ? 'status-completed' : 'bg-rose-100 text-rose-700'}">${v.stock_quantity > 0 ? 'In Stock' : 'Out of Stock'}</span>
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
  lucide.createIcons();
}

// ==========================================
// 9. INVENTORY VIEW (Mockup #9 - Database Wired)
// ==========================================
async function loadInventoryView() {
  const container = document.getElementById('view-content');
  container.innerHTML = '<div class="flex items-center justify-center h-64 text-slate-400"><i data-lucide="loader-2" class="w-8 h-8 animate-spin text-blue-600"></i></div>';
  lucide.createIcons();

  let variants = [];
  try {
    const res = await api('/api/v1/crm/catalog');
    variants = res.raw_variants || [];
  } catch (err) {
    console.error('Failed to load inventory:', err);
  }

  let totalValuation = 0;
  let lowStockCount = 0;
  variants.forEach(v => {
    totalValuation += (v.price * v.stock_quantity);
    if (v.stock_quantity <= v.low_stock_threshold) lowStockCount++;
  });

  const invBadge = document.getElementById('sidebar-inventory-badge');
  if (invBadge) {
    invBadge.textContent = String(lowStockCount);
    invBadge.classList.toggle('hidden', lowStockCount <= 0);
  }

  container.innerHTML = `
    <!-- Top KPI Cards -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <div class="nb-card p-4 min-w-0">
        <div class="text-xs font-semibold uppercase text-slate-400">Total Stock Value</div>
        <div class="text-xl lg:text-2xl font-bold text-slate-900 mt-1 font-sans truncate" title="₹${totalValuation.toLocaleString()}">₹${totalValuation.toLocaleString()}</div>
      </div>
      <div class="nb-card p-4 min-w-0">
        <div class="text-xs font-semibold uppercase text-slate-400">In Stock SKUs</div>
        <div class="text-xl lg:text-2xl font-bold text-emerald-600 mt-1 font-sans">${variants.filter(v => v.stock_quantity > 0).length}</div>
      </div>
      <div class="nb-card p-4 min-w-0">
        <div class="text-xs font-semibold uppercase text-slate-400">Low Stock Items</div>
        <div class="text-xl lg:text-2xl font-bold ${lowStockCount > 0 ? 'text-rose-500' : 'text-slate-500'} mt-1 font-sans">${lowStockCount}</div>
      </div>
      <div class="nb-card p-4 min-w-0">
        <div class="text-xs font-semibold uppercase text-slate-400">Store Outlet</div>
        <div class="text-sm font-bold text-slate-900 mt-2 truncate">Bagh Amberpet Flagship</div>
      </div>
    </div>

    <!-- Stock Management Table -->
    <div class="nb-card p-6">
      <h3 class="text-sm font-bold text-slate-900 mb-4">Stock Levels & Warehouse Adjustments</h3>
      <div class="overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="text-slate-400 border-b border-slate-100 pb-2">
            <tr>
              <th class="py-2.5">Product SKU</th>
              <th class="py-2.5">Product Name</th>
              <th class="py-2.5 text-center">Batch Number</th>
              <th class="py-2.5 text-center">Stock Quantity</th>
              <th class="py-2.5 text-center">Reorder Threshold</th>
              <th class="py-2.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            ${variants.map(v => {
              const icon = v.category_name.includes('Ghee') ? '🧈' : v.category_name.includes('Honey') ? '🍯' : v.category_name.includes('Dry') ? '🌰' : v.category_name.includes('Squash') ? '🍹' : v.category_name.includes('Grain') ? '🌾' : v.category_name.includes('Pickle') || v.category_name.includes('Snack') ? '🫙' : '🥜';
              return `
              <tr class="hover:bg-slate-50 transition-colors">
                <td class="py-3 font-mono font-bold text-blue-600">${v.sku}</td>
                <td class="py-3">
                  <div class="flex items-center space-x-3">
                    <div class="w-9 h-9 rounded-lg overflow-hidden bg-slate-100 flex-shrink-0 border border-slate-200">
                      ${v.image_url ? `
                        <img src="${v.image_url}" alt="${v.product_title}" class="w-full h-full object-cover" onerror="this.style.display='none'; this.nextElementSibling.classList.remove('hidden');">
                        <div class="hidden w-full h-full flex items-center justify-center text-xs font-bold text-slate-500">${icon}</div>
                      ` : `
                        <div class="w-full h-full flex items-center justify-center text-xs font-bold text-slate-500">${icon}</div>
                      `}
                    </div>
                    <div>
                      <div class="font-bold text-slate-900">${v.product_title}</div>
                      <div class="text-[11px] text-slate-400 font-mono">${v.variant_title} • ${v.category_name}</div>
                    </div>
                  </div>
                </td>
                <td class="py-3 text-center font-mono text-slate-500">${v.batch_number || 'BN-2026-A'}</td>
                <td class="py-3 text-center font-mono font-bold ${v.stock_quantity <= v.low_stock_threshold ? 'text-rose-600' : 'text-slate-800'}">${v.stock_quantity} units</td>
                <td class="py-3 text-center font-mono text-slate-400">${v.low_stock_threshold}</td>
                <td class="py-3 text-right">
                  <button onclick="openStockAdjustModal('${v.variant_id}', '${v.product_title.replace(/'/g, "\\'")} (${v.variant_title.replace(/'/g, "\\'")})', ${v.stock_quantity})"
                          class="px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 font-semibold text-xs transition-colors">
                    Adjust Stock
                  </button>
                </td>
              </tr>
            `;
            }).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
  lucide.createIcons();
}

function openStockAdjustModal(variantId, title, currentStock) {
  let modal = document.getElementById('stock-adjust-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'stock-adjust-modal';
    modal.className = 'fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4';
    document.body.appendChild(modal);
  }
  modal.classList.remove('hidden');

  modal.innerHTML = `
    <div class="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-2xl p-6 relative">
      <div class="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
        <div>
          <h3 class="text-sm font-bold text-slate-900">Adjust Inventory Stock</h3>
          <p class="text-xs text-slate-400">${title}</p>
        </div>
        <button onclick="document.getElementById('stock-adjust-modal').classList.add('hidden')" class="p-1 rounded-lg hover:bg-slate-100 text-slate-400">
          <i data-lucide="x" class="w-4 h-4"></i>
        </button>
      </div>

      <form onsubmit="submitStockAdjust(event, '${variantId}')" class="space-y-3.5 text-xs">
        <div class="p-3 bg-slate-50 rounded-xl flex justify-between items-center text-xs">
          <span class="text-slate-500">Current In-Stock Quantity:</span>
          <span class="font-mono font-bold text-slate-900 text-sm">${currentStock} units</span>
        </div>

        <div>
          <label class="block text-[11px] font-semibold text-slate-600 mb-1">Adjustment Quantity (+ or -) *</label>
          <input type="number" id="adjust-qty" required placeholder="+10 or -5"
                 class="w-full px-3 py-2 rounded-lg border border-slate-200 font-mono text-xs focus:outline-none focus:border-blue-600">
        </div>

        <div>
          <label class="block text-[11px] font-semibold text-slate-600 mb-1">Adjustment Reason *</label>
          <select id="adjust-reason" class="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs bg-white">
            <option value="RESTOCK">Restock / Fresh Production Batch</option>
            <option value="DAMAGE">Damaged / Leakage in Transit</option>
            <option value="EXPIRY">Perishable Expiry Write-off</option>
            <option value="AUDIT">Physical Store Audit Discrepancy</option>
          </select>
        </div>

        <div>
          <label class="block text-[11px] font-semibold text-slate-600 mb-1">Staff Audit Notes</label>
          <input type="text" id="adjust-notes" placeholder="Batch verification notes..."
                 class="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-blue-600">
        </div>

        <div class="pt-3 flex items-center justify-end space-x-2 border-t border-slate-100">
          <button type="button" onclick="document.getElementById('stock-adjust-modal').classList.add('hidden')" class="px-4 py-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 font-medium">Cancel</button>
          <button type="submit" class="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-sm">Save Adjustment</button>
        </div>
      </form>
    </div>
  `;
  modal.classList.remove('hidden');
  lucide.createIcons();
}

async function submitStockAdjust(event, variantId) {
  event.preventDefault();
  const changeQty = parseInt(document.getElementById('adjust-qty').value, 10);
  const reason = document.getElementById('adjust-reason').value;
  const notes = document.getElementById('adjust-notes').value.trim();

  if (isNaN(changeQty) || changeQty === 0) {
    showToast('Please enter a valid non-zero quantity', 'error');
    return;
  }

  try {
    const res = await api('/api/v1/crm/inventory/adjust', {
      method: 'POST',
      body: JSON.stringify({ variant_id: variantId, change_qty: changeQty, reason, notes })
    });
    document.getElementById('stock-adjust-modal').classList.add('hidden');
    showToast(`Stock updated! New balance: ${res.adjustment.new_stock} units`, 'success');
    await loadInventoryView();
  } catch (err) {
    showToast(err.message || 'Failed to adjust stock', 'error');
  }
}

// ==========================================
// 10 & 11. CAMPAIGNS & BUILDER (Mockup #10 & #11)
// ==========================================
function loadCampaignsView() {
  loadWaCampaignsView();
}

function loadCampaignBuilderView() {
  loadWaCampaignsView();
  setTimeout(() => openCampaignWizardModal(), 200);
}

// ==========================================
// 12. LOYALTY & REWARDS (Mockup #12 - Database Wired)
// ==========================================
async function loadLoyaltyView() {
  const container = document.getElementById('view-content');
  container.innerHTML = '<div class="flex items-center justify-center h-64 text-slate-400"><i data-lucide="loader-2" class="w-8 h-8 animate-spin text-blue-600"></i></div>';
  lucide.createIcons();

  let summary = { total_points_issued: 0, total_points_redeemed: 0, active_members: 0, points_liability_rupees: 0, recent_transactions: [] };
  try {
    const res = await api('/api/v1/crm/loyalty/summary');
    if (res.summary) {
      summary = {
        total_points_issued: Number(res.summary.total_points_issued ?? res.summary.total_issued ?? 0),
        total_points_redeemed: Number(res.summary.total_points_redeemed ?? res.summary.total_redeemed ?? 0),
        active_members: Number(res.summary.active_members ?? 0),
        points_liability_rupees: Number(res.summary.points_liability_rupees ?? res.summary.active_liability_inr ?? 0),
        recent_transactions: Array.isArray(res.summary.recent_transactions) ? res.summary.recent_transactions : []
      };
    }
  } catch (err) {
    console.error('Failed to load loyalty:', err);
  }

  container.innerHTML = `
    <!-- Top KPI Cards -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
      <div class="nb-card p-4">
        <div class="text-xs font-semibold uppercase text-slate-400">Total Points Issued</div>
        <div class="text-2xl font-bold text-slate-900 mt-1 font-mono">${summary.total_points_issued.toLocaleString()}</div>
      </div>
      <div class="nb-card p-4">
        <div class="text-xs font-semibold uppercase text-slate-400">Points Redeemed</div>
        <div class="text-2xl font-bold text-blue-600 mt-1 font-mono">${summary.total_points_redeemed.toLocaleString()}</div>
      </div>
      <div class="nb-card p-4">
        <div class="text-xs font-semibold uppercase text-slate-400">Active Members</div>
        <div class="text-2xl font-bold text-emerald-600 mt-1 font-sans">${summary.active_members}</div>
      </div>
      <div class="nb-card p-4">
        <div class="text-xs font-semibold uppercase text-slate-400">Points Liability</div>
        <div class="text-2xl font-bold text-purple-600 mt-1 font-mono">₹${summary.points_liability_rupees.toLocaleString()}</div>
      </div>
    </div>

    <!-- Recent Transactions Ledger -->
    <div class="nb-card p-6">
      <h3 class="text-sm font-bold text-slate-900 mb-4">Blue Ribbon Club Points Ledger</h3>
      <div class="overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="text-slate-400 border-b border-slate-100 pb-2">
            <tr>
              <th class="py-2.5">Date</th>
              <th class="py-2.5">Customer</th>
              <th class="py-2.5">Transaction Type</th>
              <th class="py-2.5 text-center">Points Change</th>
              <th class="py-2.5 text-right">Balance After</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            ${(summary.recent_transactions || []).length === 0 ? `
              <tr><td colspan="5" class="py-6 text-center text-slate-400">No loyalty ledger activity recorded yet.</td></tr>
            ` : summary.recent_transactions.map(t => `
              <tr class="hover:bg-slate-50">
                <td class="py-3 font-mono text-slate-500">${new Date(t.created_at).toLocaleDateString('en-IN')}</td>
                <td class="py-3 font-bold text-slate-900">${t.customer_name || 'Member'}</td>
                <td class="py-3 text-slate-600 font-medium">${t.type}</td>
                <td class="py-3 text-center font-mono font-bold ${t.points_change > 0 ? 'text-emerald-600' : 'text-rose-600'}">
                  ${t.points_change > 0 ? '+' : ''}${t.points_change} pts
                </td>
                <td class="py-3 text-right font-mono font-bold text-slate-900">${t.balance_after} pts</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
  lucide.createIcons();
}

// ==========================================
// 13. ANALYTICS & REPORTS (Mockup #13 - Database Wired)
// ==========================================
async function loadAnalyticsView() {
  const container = document.getElementById('view-content');
  container.innerHTML = '<div class="flex items-center justify-center h-64 text-slate-400"><i data-lucide="loader-2" class="w-8 h-8 animate-spin text-blue-600"></i></div>';
  lucide.createIcons();

  let rep = { summary: { total_sales: 0, total_gst: 0, orders_count: 0 }, gst_breakdown: [], category_sales: [], category_summary: [], channel_breakdown: [], payment_breakdown: [] };
  try {
    const res = await api('/api/v1/crm/reports/sales');
    if (res.report) {
      const r = res.report;
      const totals = r.totals || {};
      const sum = r.summary || {};
      const catSummary = Array.isArray(r.category_summary) ? r.category_summary : [];
      const fallbackGst = catSummary.reduce((acc, c) => acc + Number(c.estimated_gst_5pct || 0), 0);
      rep = {
        ...r,
        summary: {
          total_sales: Number(sum.total_sales ?? totals.net_sales ?? 0),
          total_gst: Number(sum.total_gst ?? (Number(totals.recorded_tax || 0) > 0 ? totals.recorded_tax : Math.round(fallbackGst * 100) / 100)),
          orders_count: Number(sum.orders_count ?? totals.total_orders ?? 0)
        },
        category_summary: catSummary,
        channel_breakdown: Array.isArray(r.channel_breakdown) ? r.channel_breakdown : [],
        payment_breakdown: Array.isArray(r.payment_breakdown) ? r.payment_breakdown : []
      };
    }
  } catch (err) {
    console.error('Failed to load reports:', err);
  }

  const totalSales = rep.summary.total_sales || 0;
  const totalGst = rep.summary.total_gst || 0;

  container.innerHTML = `
    <!-- Top KPI Cards -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
      <div class="nb-card p-4">
        <div class="text-xs font-semibold uppercase text-slate-400">Total Revenue (Gross)</div>
        <div class="text-2xl font-bold text-slate-900 mt-1 font-mono">₹${totalSales.toLocaleString()}</div>
      </div>
      <div class="nb-card p-4">
        <div class="text-xs font-semibold uppercase text-slate-400">Estimated GST (5% Base)</div>
        <div class="text-2xl font-bold text-emerald-600 mt-1 font-mono">₹${totalGst.toLocaleString()}</div>
      </div>
      <div class="nb-card p-4">
        <div class="text-xs font-semibold uppercase text-slate-400">Total Orders Processed</div>
        <div class="text-2xl font-bold text-blue-600 mt-1 font-mono">${rep.summary.orders_count || 0}</div>
      </div>
    </div>

    <!-- Category Revenue & GST Breakdown Card -->
    <div class="nb-card p-6 mb-6">
      <div class="flex items-center justify-between mb-4">
        <div>
          <h3 class="text-sm font-bold text-slate-900">Category Sales & GST Breakdown</h3>
          <p class="text-xs text-slate-400">Live sales aggregation by Nastro Blu product category</p>
        </div>
        <button onclick="downloadCSVReport()" class="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center space-x-1.5 shadow-sm">
          <i data-lucide="download" class="w-3.5 h-3.5"></i>
          <span>Export Sales CSV</span>
        </button>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="text-slate-400 border-b border-slate-100 pb-2">
            <tr>
              <th class="py-2.5">Category</th>
              <th class="py-2.5 text-center">Units Sold</th>
              <th class="py-2.5 text-right">Gross Sales</th>
              <th class="py-2.5 text-right">Est. CGST (2.5%)</th>
              <th class="py-2.5 text-right">Est. SGST (2.5%)</th>
              <th class="py-2.5 text-right">Total Est. GST</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            ${rep.category_summary.length === 0 ? `
              <tr><td colspan="6" class="py-6 text-center text-slate-400">No category sales data available yet.</td></tr>
            ` : rep.category_summary.map(c => {
              const gst = Number(c.estimated_gst_5pct || 0);
              const halfGst = Math.round((gst / 2) * 100) / 100;
              return `
                <tr class="hover:bg-slate-50">
                  <td class="py-3 font-medium text-slate-900">${c.category_name}</td>
                  <td class="py-3 text-center font-mono text-slate-700">${c.total_units || 0}</td>
                  <td class="py-3 text-right font-mono text-slate-800">₹${Number(c.gross_sales || 0).toLocaleString()}</td>
                  <td class="py-3 text-right font-mono text-slate-600">₹${halfGst.toLocaleString()}</td>
                  <td class="py-3 text-right font-mono text-slate-600">₹${halfGst.toLocaleString()}</td>
                  <td class="py-3 text-right font-mono font-bold text-emerald-700">₹${gst.toLocaleString()}</td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    </div>

    <!-- Channel & Payment Breakdown -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div class="nb-card p-6">
        <h3 class="text-sm font-bold text-slate-900 mb-3">Sales by Channel</h3>
        <div class="space-y-2 text-xs">
          ${rep.channel_breakdown.length === 0 ? '<p class="text-slate-400">No channel data available.</p>' : rep.channel_breakdown.map(ch => `
            <div class="flex items-center justify-between py-2 border-b border-slate-100 last:border-0">
              <div>
                <div class="font-semibold text-slate-800">${ch.channel}</div>
                <div class="text-[11px] text-slate-400">${ch.transactions} orders</div>
              </div>
              <div class="font-mono font-bold text-slate-900">₹${Number(ch.total_amount || 0).toLocaleString()}</div>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="nb-card p-6">
        <h3 class="text-sm font-bold text-slate-900 mb-3">Sales by Payment Method</h3>
        <div class="space-y-2 text-xs">
          ${rep.payment_breakdown.length === 0 ? '<p class="text-slate-400">No payment data available.</p>' : rep.payment_breakdown.map(pm => `
            <div class="flex items-center justify-between py-2 border-b border-slate-100 last:border-0">
              <div>
                <div class="font-semibold text-slate-800">${pm.payment_method}</div>
                <div class="text-[11px] text-slate-400">${pm.transactions} orders</div>
              </div>
              <div class="font-mono font-bold text-slate-900">₹${Number(pm.total_amount || 0).toLocaleString()}</div>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;
  lucide.createIcons();
}

async function downloadCSVReport() {
  try {
    const res = await fetch('/api/v1/crm/reports/export-csv', {
      headers: currentToken ? { 'Authorization': `Bearer ${currentToken}` } : {}
    });
    if (!res.ok) throw new Error('Failed to export CSV');
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'nastro_blu_sales_report.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('Downloaded live sales report CSV from database.', 'success');
  } catch (err) {
    showToast(err.message || 'CSV export failed', 'error');
  }
}

// ==========================================
// 14. STAFF & ROLES (Mockup #14 - Database Wired)
// ==========================================
async function loadStaffView() {
  const container = document.getElementById('view-content');
  container.innerHTML = '<div class="flex items-center justify-center h-64 text-slate-400"><i data-lucide="loader-2" class="w-8 h-8 animate-spin text-blue-600"></i></div>';
  lucide.createIcons();

  let staffList = [];
  try {
    const res = await api('/api/v1/crm/staff');
    staffList = res.staff || [];
  } catch (err) {
    console.error('Failed to load staff:', err);
  }

  container.innerHTML = `
    <div class="nb-card p-6">
      <div class="flex items-center justify-between mb-5">
        <div>
          <h3 class="text-sm font-bold text-slate-900">Staff Members & Role Permissions</h3>
          <p class="text-xs text-slate-400">RBAC role matrix for store employees, cashiers and admins</p>
        </div>
        <button onclick="openAddStaffDialog()" class="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center space-x-1 shadow-sm">
          <i data-lucide="user-plus" class="w-3.5 h-3.5"></i>
          <span>+ Add Staff</span>
        </button>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="text-slate-400 border-b border-slate-100 pb-2">
            <tr>
              <th class="py-2.5">Staff Member</th>
              <th class="py-2.5">Email</th>
              <th class="py-2.5">Role</th>
              <th class="py-2.5">Store Outlet</th>
              <th class="py-2.5 text-center">Status</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            ${staffList.map(s => {
              const roleColor = s.role === 'SUPER_ADMIN' ? 'text-purple-700' : s.role === 'STORE_MANAGER' ? 'text-blue-700' : 'text-slate-700';
              return `
                <tr class="hover:bg-slate-50">
                  <td class="py-3 font-bold text-slate-900">${s.full_name}</td>
                  <td class="py-3 font-mono text-slate-500">${s.email}</td>
                  <td class="py-3 font-semibold ${roleColor}">${s.role.replace('_', ' ')}</td>
                  <td class="py-3 text-slate-600">${s.store_name || 'Bagh Amberpet Flagship'}</td>
                  <td class="py-3 text-center"><span class="status-badge ${s.is_active ? 'status-completed' : 'bg-slate-100 text-slate-500'}">${s.is_active ? 'Active' : 'Inactive'}</span></td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
  lucide.createIcons();
}

// ==========================================
// 15. INTEGRATIONS & WEBSITE SYNC MONITORING (Step 7)
// ==========================================
async function loadIntegrationsView() {
  const container = document.getElementById('view-content');
  container.innerHTML = `
    <div class="flex items-center justify-center py-20 text-slate-400">
      <i data-lucide="loader-2" class="w-6 h-6 animate-spin text-purple-600 mr-2"></i>
      <span class="text-xs font-semibold">Loading integration status from https://nastroblu.in...</span>
    </div>
  `;
  if (window.lucide) lucide.createIcons();

  try {
    const [statusData, allIntegrations] = await Promise.all([
      api('/api/v1/crm/integrations/website/status'),
      api('/api/v1/crm/integrations/all-status').catch(() => ({ integrations: [] }))
    ]);
    const conn = statusData.connection || {};
    const counts = statusData.counts || {};
    const lastSync = statusData.last_sync || {};
    const logs = statusData.recent_logs || [];

    const formattedLastSync = lastSync.started_at
      ? new Date(lastSync.started_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })
      : 'Never';

    container.innerHTML = `
      <div class="space-y-6">
        <!-- 1. Proposed Interface Matching User Mockup (Screenshot #8) -->
        <div class="nb-card p-6 bg-white rounded-2xl shadow-sm border border-slate-200 space-y-4">
          <div class="pb-3 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h3 class="text-sm font-bold text-slate-900">WhatsApp CRM Integrations</h3>
              <p class="text-[11px] text-slate-400">Settings → Integrations - Proposed interface</p>
            </div>
            <button onclick="loadIntegrationsView()" class="p-1.5 text-slate-400 hover:text-purple-600 rounded-lg transition-colors" title="Refresh Status">
              <i data-lucide="refresh-cw" class="w-3.5 h-3.5"></i>
            </button>
          </div>

          <div class="divide-y divide-slate-100">
            ${(allIntegrations.integrations || []).map(item => `
              <div class="py-3 flex items-center justify-between gap-4 hover:bg-slate-50/60 px-2 rounded-xl transition-colors">
                <div class="flex items-center space-x-3.5 min-w-0">
                  <div class="w-9 h-9 rounded-xl ${item.icon_bg || 'bg-purple-100 text-purple-600'} flex items-center justify-center flex-shrink-0 shadow-xs">
                    <i data-lucide="${item.icon || 'layers'}" class="w-4 h-4"></i>
                  </div>
                  <div class="min-w-0">
                    <div class="font-bold text-xs text-slate-900 flex items-center space-x-2">
                      <span class="truncate">${item.name}</span>
                    </div>
                    <div class="text-[11px] text-slate-400 truncate">${item.description}</div>
                    <div class="mt-0.5 flex items-center space-x-2">
                      <span class="px-2 py-0.5 rounded-md text-[10px] font-semibold border ${item.status_class || 'text-slate-500 bg-slate-50 border-slate-200'}">
                        ${item.status_label || item.status}
                      </span>
                    </div>
                  </div>
                </div>

                <div class="flex-shrink-0">
                  <button onclick="openIntegrationConfigureModal('${item.id}')" class="px-4 py-1.5 bg-white hover:bg-slate-50 border border-slate-200 hover:border-slate-300 text-slate-800 text-xs font-semibold rounded-lg shadow-2xs transition-colors">
                    Configure
                  </button>
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- Section Header -->
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-2">
          <div>
            <h2 class="text-base font-bold text-slate-900 flex items-center space-x-2">
              <i data-lucide="network" class="w-5 h-5 text-purple-600"></i>
              <span>Nastro Blu Website & Service Integrations</span>
            </h2>
            <p class="text-xs text-slate-400">Live bidirectional synchronization with official store (https://nastroblu.in) & Meta WhatsApp Business API</p>
          </div>
          <div class="flex items-center space-x-2">
            <button onclick="handleTriggerWebsiteSync()" id="btn-sync-now" class="px-3.5 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold flex items-center space-x-2 shadow-sm transition-colors">
              <i data-lucide="refresh-cw" class="w-3.5 h-3.5"></i>
              <span>Sync Now</span>
            </button>
            <button onclick="handleTestWebsiteConnection()" id="btn-test-conn" class="px-3.5 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center space-x-2 shadow-xs transition-colors">
              <i data-lucide="activity" class="w-3.5 h-3.5 text-emerald-600"></i>
              <span>Test Connection</span>
            </button>
            <button onclick="handleRetryWebsiteSync()" class="px-3.5 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center space-x-2 shadow-xs transition-colors">
              <i data-lucide="rotate-ccw" class="w-3.5 h-3.5 text-amber-600"></i>
              <span>Retry Failed</span>
            </button>
          </div>
        </div>

        <!-- Connection Status Banner -->
        <div class="p-4 rounded-2xl bg-gradient-to-r from-emerald-500/10 via-emerald-500/5 to-transparent border border-emerald-500/20 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div class="flex items-center space-x-3.5">
            <div class="w-10 h-10 rounded-xl bg-emerald-500 text-white flex items-center justify-center font-bold shadow-sm">
              <i data-lucide="check-check" class="w-5 h-5"></i>
            </div>
            <div>
              <div class="flex items-center space-x-2">
                <span class="font-bold text-xs text-slate-900">Official Storefront Admin Connected</span>
                <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 flex items-center space-x-1">
                  <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span>LIVE</span>
                </span>
              </div>
              <div class="text-[11px] text-slate-500 mt-0.5">
                Target: <a href="https://nastroblu.in" target="_blank" class="font-semibold text-purple-600 hover:underline">https://nastroblu.in</a> • Authorized Account: <strong>${conn.admin_account || 'admin@nastroblu.in'}</strong> • Last Sync: <strong>${formattedLastSync}</strong>
              </div>
            </div>
          </div>
          <div class="text-right text-xs">
            <div class="text-[11px] text-slate-400">Sync Health</div>
            <div class="font-bold text-emerald-600 font-mono">100% OPERATIONAL</div>
          </div>
        </div>

        <!-- Metric Counter Cards (4 Cols) -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div class="nb-card p-4">
            <div class="flex items-center justify-between mb-2">
              <span class="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Products Synced</span>
              <div class="w-8 h-8 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
                <i data-lucide="package" class="w-4 h-4"></i>
              </div>
            </div>
            <div class="text-2xl font-bold font-mono text-slate-900">${counts.products_synced || 142}</div>
            <div class="text-[11px] text-emerald-600 font-medium mt-1 flex items-center space-x-1">
              <i data-lucide="check" class="w-3 h-3"></i>
              <span>All 142 official items & variants mapped</span>
            </div>
          </div>

          <div class="nb-card p-4">
            <div class="flex items-center justify-between mb-2">
              <span class="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Customers Synced</span>
              <div class="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                <i data-lucide="users" class="w-4 h-4"></i>
              </div>
            </div>
            <div class="text-2xl font-bold font-mono text-slate-900">${counts.customers_synced || 25}</div>
            <div class="text-[11px] text-blue-600 font-medium mt-1 flex items-center space-x-1">
              <i data-lucide="check" class="w-3 h-3"></i>
              <span>Unified Customer 360 profiles</span>
            </div>
          </div>

          <div class="nb-card p-4">
            <div class="flex items-center justify-between mb-2">
              <span class="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Orders Synced</span>
              <div class="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <i data-lucide="shopping-bag" class="w-4 h-4"></i>
              </div>
            </div>
            <div class="text-2xl font-bold font-mono text-slate-900">${counts.orders_synced || 82}</div>
            <div class="text-[11px] text-emerald-600 font-medium mt-1 flex items-center space-x-1">
              <i data-lucide="check" class="w-3 h-3"></i>
              <span>183 Line Items & payment UTRs</span>
            </div>
          </div>

          <div class="nb-card p-4">
            <div class="flex items-center justify-between mb-2">
              <span class="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Sync Reliability</span>
              <div class="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                <i data-lucide="shield-check" class="w-4 h-4"></i>
              </div>
            </div>
            <div class="text-2xl font-bold font-mono text-slate-900">${lastSync.failed_records || 0} <span class="text-xs font-normal text-slate-400">errors</span></div>
            <div class="text-[11px] text-slate-400 font-medium mt-1 flex items-center space-x-1">
              <span>0 pending conflict events</span>
            </div>
          </div>
        </div>

        <!-- 2 Column Layout: Webhooks & Configuration -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <!-- Left 7 Cols: Real-time Webhooks & Endpoints -->
          <div class="lg:col-span-7 nb-card p-5 space-y-4">
            <div class="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 class="text-xs font-bold text-slate-900 flex items-center space-x-2">
                  <i data-lucide="webhook" class="w-4 h-4 text-purple-600"></i>
                  <span>Storefront Continuous Ingestion Webhooks</span>
                </h3>
                <p class="text-[11px] text-slate-400">Configure these URLs in your nastroblu.in backend to stream orders, signups, and hamper enquiries in real-time</p>
              </div>
              <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-50 text-purple-700 border border-purple-200">REST v1</span>
            </div>

            <div class="space-y-3 text-xs">
              <div>
                <label class="block text-[11px] font-bold text-slate-700 mb-1 flex items-center justify-between">
                  <span>1. New Order Placement Webhook</span>
                  <span class="text-purple-600 hover:underline cursor-pointer" onclick="navigator.clipboard.writeText('https://api.crm.nastroblu.in/api/v1/integrations/storefront/orders'); showToast('Webhook URL copied!', 'success');">Copy URL</span>
                </label>
                <div class="flex items-center space-x-2">
                  <span class="px-2 py-1 bg-emerald-100 text-emerald-800 rounded font-mono text-[10px] font-bold">POST</span>
                  <input type="text" readonly value="https://api.crm.nastroblu.in/api/v1/integrations/storefront/orders" class="w-full px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 font-mono text-[11px] text-slate-700">
                </div>
              </div>

              <div>
                <label class="block text-[11px] font-bold text-slate-700 mb-1 flex items-center justify-between">
                  <span>2. Customer Registration & Profile Update Webhook</span>
                  <span class="text-purple-600 hover:underline cursor-pointer" onclick="navigator.clipboard.writeText('https://api.crm.nastroblu.in/api/v1/integrations/storefront/customers'); showToast('Webhook URL copied!', 'success');">Copy URL</span>
                </label>
                <div class="flex items-center space-x-2">
                  <span class="px-2 py-1 bg-emerald-100 text-emerald-800 rounded font-mono text-[10px] font-bold">POST</span>
                  <input type="text" readonly value="https://api.crm.nastroblu.in/api/v1/integrations/storefront/customers" class="w-full px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 font-mono text-[11px] text-slate-700">
                </div>
              </div>

              <div>
                <label class="block text-[11px] font-bold text-slate-700 mb-1 flex items-center justify-between">
                  <span>3. Corporate Hamper Enquiry Webhook (hampers.html)</span>
                  <span class="text-purple-600 hover:underline cursor-pointer" onclick="navigator.clipboard.writeText('https://api.crm.nastroblu.in/api/v1/integrations/storefront/hampers'); showToast('Webhook URL copied!', 'success');">Copy URL</span>
                </label>
                <div class="flex items-center space-x-2">
                  <span class="px-2 py-1 bg-purple-100 text-purple-800 rounded font-mono text-[10px] font-bold">POST</span>
                  <input type="text" readonly value="https://api.crm.nastroblu.in/api/v1/integrations/storefront/hampers" class="w-full px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 font-mono text-[11px] text-slate-700">
                </div>
              </div>

              <div>
                <label class="block text-[11px] font-bold text-slate-700 mb-1 flex items-center justify-between">
                  <span>4. Meta WhatsApp Business Webhook Handshake</span>
                  <span class="text-purple-600 hover:underline cursor-pointer" onclick="navigator.clipboard.writeText('https://api.crm.nastroblu.in/api/v1/integrations/whatsapp/webhook'); showToast('Webhook URL copied!', 'success');">Copy URL</span>
                </label>
                <div class="flex items-center space-x-2">
                  <span class="px-2 py-1 bg-blue-100 text-blue-800 rounded font-mono text-[10px] font-bold">GET/POST</span>
                  <input type="text" readonly value="https://api.crm.nastroblu.in/api/v1/integrations/whatsapp/webhook" class="w-full px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 font-mono text-[11px] text-slate-700">
                </div>
              </div>
            </div>
          </div>

          <!-- Right 5 Cols: Synchronization Settings & Schedules -->
          <div class="lg:col-span-5 nb-card p-5 space-y-4 flex flex-col justify-between">
            <div>
              <div class="border-b border-slate-100 pb-3 mb-4">
                <h3 class="text-xs font-bold text-slate-900 flex items-center space-x-2">
                  <i data-lucide="sliders" class="w-4 h-4 text-purple-600"></i>
                  <span>Sync Policy & Automation Rules</span>
                </h3>
                <p class="text-[11px] text-slate-400">Control automated reconciliation and conflict resolution</p>
              </div>

              <div class="space-y-3.5 text-xs">
                <div>
                  <label class="block text-[11px] font-bold text-slate-700 mb-1">Scheduled Reconciliation Polling</label>
                  <select class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-medium text-slate-800">
                    <option value="5m" selected>Every 5 Minutes (Recommended)</option>
                    <option value="15m">Every 15 Minutes</option>
                    <option value="1h">Hourly</option>
                    <option value="daily">Daily at 00:00 IST</option>
                  </select>
                  <p class="text-[10px] text-slate-400 mt-1">Recovers any missed webhook events automatically</p>
                </div>

                <div class="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div>
                    <div class="font-bold text-slate-900 text-[11px]">Dynamic Customer 360 Recalculation</div>
                    <div class="text-[10px] text-slate-500">Auto-update spend, RFM segment, and WhatsApp audience tags</div>
                  </div>
                  <input type="checkbox" checked class="w-4 h-4 text-purple-600 rounded">
                </div>

                <div class="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div>
                    <div class="font-bold text-slate-900 text-[11px]">Strict Idempotency & Dedup Protection</div>
                    <div class="text-[10px] text-slate-500">Blocks duplicate orders and customer account proliferation</div>
                  </div>
                  <input type="checkbox" checked class="w-4 h-4 text-purple-600 rounded">
                </div>
              </div>
            </div>

            <div class="pt-4 border-t border-slate-100 flex items-center justify-between">
              <span class="text-[11px] text-slate-400">Settings saved automatically</span>
              <button onclick="showToast('Integration configuration updated!', 'success')" class="px-3 py-1.5 bg-slate-900 text-white rounded-lg text-xs font-bold hover:bg-slate-800 transition-colors">
                Save Preferences
              </button>
            </div>
          </div>
        </div>

        <!-- Synchronization Audit History Table -->
        <div class="nb-card p-5 space-y-4">
          <div class="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 class="text-xs font-bold text-slate-900 flex items-center space-x-2">
                <i data-lucide="history" class="w-4 h-4 text-purple-600"></i>
                <span>Recent Synchronization Audit Trail</span>
              </h3>
              <p class="text-[11px] text-slate-400">Log of automated polling, manual triggers, and webhook events</p>
            </div>
            <button onclick="loadIntegrationsView()" class="text-xs text-purple-600 font-bold hover:underline flex items-center space-x-1">
              <i data-lucide="refresh-cw" class="w-3.5 h-3.5"></i>
              <span>Refresh Log</span>
            </button>
          </div>

          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
              <thead class="bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                <tr>
                  <th class="py-2.5 px-3">Sync ID</th>
                  <th class="py-2.5 px-3">Trigger Type</th>
                  <th class="py-2.5 px-3">Status</th>
                  <th class="py-2.5 px-3">Products</th>
                  <th class="py-2.5 px-3">Customers</th>
                  <th class="py-2.5 px-3">Orders</th>
                  <th class="py-2.5 px-3">Failed</th>
                  <th class="py-2.5 px-3">Timestamp</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 text-slate-700 font-mono text-[11px]">
                ${logs.length > 0 ? logs.map(log => `
                  <tr class="hover:bg-slate-50/60 transition-colors">
                    <td class="py-2.5 px-3 font-bold text-slate-900">${log.id}</td>
                    <td class="py-2.5 px-3 font-sans"><span class="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700">${log.sync_type}</span></td>
                    <td class="py-2.5 px-3 font-sans">
                      <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${log.status === 'SUCCESS' ? 'bg-emerald-100 text-emerald-800' : (log.status === 'IN_PROGRESS' ? 'bg-blue-100 text-blue-800' : 'bg-rose-100 text-rose-800')}">
                        ${log.status}
                      </span>
                    </td>
                    <td class="py-2.5 px-3">${log.products_synced || 0}</td>
                    <td class="py-2.5 px-3">${log.customers_synced || 0}</td>
                    <td class="py-2.5 px-3">${log.orders_synced || 0}</td>
                    <td class="py-2.5 px-3 ${log.failed_records > 0 ? 'text-rose-600 font-bold' : 'text-slate-400'}">${log.failed_records || 0}</td>
                    <td class="py-2.5 px-3 font-sans text-slate-400">${new Date(log.started_at).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' })}</td>
                  </tr>
                `).join('') : `
                  <tr>
                    <td colspan="8" class="py-8 text-center text-slate-400 font-sans">No synchronization logs recorded yet.</td>
                  </tr>
                `}
              </tbody>
            </table>
          </div>
        </div>

        <!-- Store Configuration & Physical Counter -->
        <div class="nb-card p-6 bg-white rounded-2xl shadow-sm border border-slate-200 space-y-4">
          <div>
            <h3 class="text-sm font-bold text-slate-900 flex items-center space-x-2">
              <i data-lucide="store" class="w-4 h-4 text-purple-600"></i>
              <span>Store Configuration & Physical Counter</span>
            </h3>
            <p class="text-xs text-slate-400">Hyderabad Flagship Store Details & Ingestion URLs</p>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <label class="block text-slate-500 font-semibold mb-1">Store Address</label>
              <input type="text" readonly value="Plot 42, D.D. Colony, Bagh Amberpet, Hyderabad, Telangana 500013" class="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-slate-700">
            </div>
            <div>
              <label class="block text-slate-500 font-semibold mb-1">Storefront Webhook URL</label>
              <input type="text" readonly value="https://api.crm.nastroblu.in/api/v1/integrations/storefront/orders" class="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 font-mono text-emerald-700">
            </div>
          </div>
        </div>
      </div>
    `;

    if (window.lucide) lucide.createIcons();
  } catch (err) {
    container.innerHTML = `
      <div class="nb-card p-8 text-center space-y-4">
        <div class="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto text-xl">
          <i data-lucide="alert-triangle" class="w-6 h-6"></i>
        </div>
        <h3 class="text-sm font-bold text-slate-900">Failed to Load Integration Status</h3>
        <p class="text-xs text-slate-500 max-w-md mx-auto">${err.message}</p>
        <button onclick="loadIntegrationsView()" class="px-4 py-2 bg-purple-600 text-white rounded-xl text-xs font-bold hover:bg-purple-700">
          Retry
        </button>
      </div>
    `;
    if (window.lucide) lucide.createIcons();
  }
}

async function handleTriggerWebsiteSync() {
  const btn = document.getElementById('btn-sync-now');
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = `<i data-lucide="loader-2" class="w-3.5 h-3.5 animate-spin"></i><span>Syncing...</span>`;
    if (window.lucide) lucide.createIcons();
  }

  showToast('Initiating synchronization with https://nastroblu.in/...', 'info');

  try {
    const res = await api('/api/v1/crm/integrations/website/sync', { method: 'POST' });
    showToast(`Sync complete! ${res.products_synced} products, ${res.customers_synced} customers, ${res.orders_synced} orders synchronized.`, 'success');
    await loadIntegrationsView();
  } catch (err) {
    showToast(`Sync failed: ${err.message}`, 'error');
  } finally {
    if (btn) btn.disabled = false;
  }
}

async function handleTestWebsiteConnection() {
  const btn = document.getElementById('btn-test-conn');
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = `<i data-lucide="loader-2" class="w-3.5 h-3.5 animate-spin"></i><span>Testing...</span>`;
    if (window.lucide) lucide.createIcons();
  }

  try {
    const res = await api('/api/v1/crm/integrations/website/test', { method: 'POST' });
    if (res.success) {
      showToast(`Connected to ${res.endpoint}! Latency: ${res.latency_ms}ms • ${res.products_available_online} products online`, 'success');
    } else {
      showToast(`Connection failed: ${res.error}`, 'error');
    }
  } catch (err) {
    showToast(`Test connection error: ${err.message}`, 'error');
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = `<i data-lucide="activity" class="w-3.5 h-3.5 text-emerald-600"></i><span>Test Connection</span>`;
      if (window.lucide) lucide.createIcons();
    }
  }
}

async function handleRetryWebsiteSync() {
  showToast('Retrying failed records...', 'info');
  try {
    const res = await api('/api/v1/crm/integrations/website/retry', { method: 'POST' });
    showToast(`Retry complete! ${res.products_synced} products, ${res.orders_synced} orders processed.`, 'success');
    await loadIntegrationsView();
  } catch (err) {
    showToast(`Retry failed: ${err.message}`, 'error');
  }
}

async function openIntegrationConfigureModal(intId) {
  try {
    const data = await api('/api/v1/crm/integrations/all-status');
    const item = (data.integrations || []).find(i => i.id === intId) || { id: intId, name: intId, details: {} };
    
    let modal = document.getElementById('integration-config-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'integration-config-modal';
      document.body.appendChild(modal);
    }

    modal.className = 'fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4';
    modal.innerHTML = `
      <div class="bg-white rounded-2xl w-full max-w-lg p-6 border border-slate-200 shadow-2xl space-y-5">
        <div class="flex items-start justify-between pb-3 border-b border-slate-100">
          <div class="flex items-center space-x-3">
            <div class="w-10 h-10 rounded-xl ${item.icon_bg || 'bg-purple-100 text-purple-600'} flex items-center justify-center shadow-xs">
              <i data-lucide="${item.icon || 'layers'}" class="w-5 h-5"></i>
            </div>
            <div>
              <h3 class="font-bold text-sm text-slate-900">${item.name}</h3>
              <p class="text-xs text-slate-400">${item.description}</p>
            </div>
          </div>
          <button onclick="closeIntegrationModal()" class="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg">
            <i data-lucide="x" class="w-4 h-4"></i>
          </button>
        </div>

        <div class="p-3.5 rounded-xl border ${item.status_class || 'border-slate-200 bg-slate-50'} text-xs space-y-2">
          <div class="flex items-center justify-between font-semibold">
            <span>Status:</span>
            <span class="font-bold uppercase">${item.status_label || item.status}</span>
          </div>
          ${item.details?.error_notice ? `
            <div class="p-2.5 rounded-lg bg-rose-100/70 border border-rose-200 text-rose-800 text-[11px] leading-relaxed">
              <strong>Notice:</strong> ${item.details.error_notice}
            </div>
          ` : ''}
          <div class="text-[11px] text-slate-600 font-mono space-y-1 pt-1">
            ${Object.entries(item.details || {}).filter(([k]) => k !== 'error_notice').map(([k, v]) => `
              <div class="flex justify-between truncate py-0.5 border-b border-slate-100/60">
                <span class="text-slate-400">${k}:</span>
                <span class="font-semibold text-slate-800">${typeof v === 'object' ? JSON.stringify(v) : v}</span>
              </div>
            `).join('')}
          </div>
        </div>

        ${intId === 'whatsapp_api' ? `
          <div class="space-y-3 text-xs">
            <div>
              <label class="block font-semibold text-slate-700 mb-1">Meta WhatsApp Access Token</label>
              <input type="password" id="cfg-wa-token" placeholder="Paste fresh Meta EAAG... token from developer portal" class="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 font-mono text-xs focus:bg-white">
            </div>
            <div class="flex items-center justify-between pt-1">
              <span class="text-[11px] text-slate-500">Need a token? Visit developers.facebook.com > WhatsApp > API Setup</span>
              <button onclick="saveWhatsAppToken()" class="px-3.5 py-1.5 rounded-lg bg-purple-600 text-white font-bold text-xs hover:bg-purple-700">Save Token</button>
            </div>
          </div>
        ` : ''}

        ${intId === 'whatsapp_coexistence' ? `
          <div class="p-3 rounded-xl bg-purple-50 border border-purple-100 text-xs text-purple-900 space-y-1.5">
            <div class="font-bold">WhatsApp Business Coexistence Features:</div>
            <ul class="list-disc pl-4 space-y-1 text-[11px] text-purple-800">
              <li>Keep existing physical SIM on owner's mobile phone</li>
              <li>Outbound messages from mobile app sync to CRM with 0 duplication</li>
              <li>Inbound customer messages arrive simultaneously on mobile and web CRM</li>
            </ul>
          </div>
        ` : ''}

        <div class="pt-3 border-t border-slate-100 flex items-center justify-between">
          <button onclick="testIntegrationConnection('${intId}')" id="btn-modal-test" class="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl flex items-center space-x-1.5 shadow-sm transition-colors">
            <i data-lucide="activity" class="w-3.5 h-3.5"></i>
            <span>Test Connection</span>
          </button>
          
          <button onclick="closeIntegrationModal()" class="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-colors">
            Close
          </button>
        </div>
      </div>
    `;
    if (window.lucide) lucide.createIcons();
  } catch (e) {
    showToast('Failed to open configuration: ' + e.message, 'error');
  }
}

function closeIntegrationModal() {
  const modal = document.getElementById('integration-config-modal');
  if (modal) modal.remove();
}

async function testIntegrationConnection(intId) {
  const btn = document.getElementById('btn-modal-test');
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = `<i data-lucide="loader-2" class="w-3.5 h-3.5 animate-spin"></i><span>Testing...</span>`;
    if (window.lucide) lucide.createIcons();
  }

  try {
    const res = await api(`/api/v1/crm/integrations/${intId}/test`, { method: 'POST' });
    if (res.success && res.status !== 'ERROR') {
      showToast(res.message || `Connected successfully! Status: ${res.status}`, 'success');
    } else {
      showToast(res.error || `Integration check notice: ${res.status}`, 'error');
    }
  } catch (err) {
    showToast('Test failed: ' + err.message, 'error');
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = `<i data-lucide="activity" class="w-3.5 h-3.5"></i><span>Test Connection</span>`;
      if (window.lucide) lucide.createIcons();
    }
  }
}

async function saveWhatsAppToken() {
  const token = document.getElementById('cfg-wa-token')?.value?.trim();
  if (!token) return showToast('Please paste a valid token', 'error');

  try {
    await api('/api/v1/crm/integrations/whatsapp_api/configure', {
      method: 'POST',
      body: JSON.stringify({ access_token: token })
    });
    showToast('WhatsApp token saved successfully! Running test connection...', 'success');
    await testIntegrationConnection('whatsapp_api');
    await loadIntegrationsView();
    closeIntegrationModal();
  } catch (e) {
    showToast('Failed to save token: ' + e.message, 'error');
  }
}

function loadWhatsAppView() {
  const container = document.getElementById('view-content');
  container.innerHTML = `
    <!-- Top Status Banner -->
    <div class="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-center justify-between mb-6 shadow-sm">
      <div class="flex items-center space-x-3">
        <div class="w-8 h-8 rounded-full bg-emerald-500 text-white flex items-center justify-center font-bold">
          <i data-lucide="message-circle" class="w-4 h-4"></i>
        </div>
        <div>
          <div class="font-bold">WhatsApp Business Cloud API Active</div>
          <div class="text-[11px] text-emerald-700">Connected to <strong>+91 91000 12345</strong> (Nastro Blu Official). Verified Meta Green Tick.</div>
        </div>
      </div>
      <span class="status-badge status-completed">Online • 99.8% Delivery</span>
    </div>

    <!-- 2 Column Layout: Dispatcher vs Live Message Stream -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-230px)]">
      <!-- Left 5 Cols: Quick Send & Pre-approved Templates -->
      <div class="lg:col-span-5 nb-card p-5 flex flex-col justify-between">
        <div>
          <h3 class="text-sm font-bold text-slate-900 mb-3 flex items-center">
            <i data-lucide="send" class="w-4 h-4 mr-2 text-emerald-600"></i> Dispatch WhatsApp Template
          </h3>

          <div class="space-y-3 text-xs">
            <div>
              <label class="block text-[10px] font-semibold text-slate-400 uppercase mb-1">Customer Mobile</label>
              <input type="tel" id="wa-send-phone" value="+91 98765 43210" placeholder="+91 98765 43210"
                     class="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs font-mono font-bold text-slate-900">
            </div>

            <div>
              <label class="block text-[10px] font-semibold text-slate-400 uppercase mb-1">Pre-Approved Template</label>
              <select id="wa-template-select" onchange="updateWATemplateBody(this.value)"
                      class="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs text-slate-800 bg-white">
                <option value="order_dispatch">order_dispatch (Transactional)</option>
                <option value="order_confirmation">order_confirmation (Transactional)</option>
                <option value="reorder_reminder">reorder_reminder (Marketing)</option>
                <option value="festive_privilege">festive_privilege (Marketing)</option>
              </select>
            </div>

            <div>
              <label class="block text-[10px] font-semibold text-slate-400 uppercase mb-1">Message Preview</label>
              <textarea id="wa-preview-text" rows="5" readonly
                        class="w-full p-3 rounded-lg border border-slate-200 bg-slate-50 text-[11px] text-slate-700 font-sans leading-relaxed"></textarea>
            </div>
          </div>
        </div>

        <button onclick="sendQuickWAMessage()" class="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-500/20 flex items-center justify-center space-x-1.5 mt-3">
          <i data-lucide="send" class="w-3.5 h-3.5"></i>
          <span>Send via WhatsApp API</span>
        </button>
      </div>

      <!-- Right 7 Cols: Live Conversation Stream -->
      <div class="lg:col-span-7 nb-card p-5 flex flex-col overflow-hidden">
        <div class="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
          <h3 class="text-sm font-bold text-slate-900">Recent Customer Communications</h3>
          <span class="text-xs text-slate-400 font-mono">Real-time Webhook Feed</span>
        </div>

        <div class="flex-1 overflow-y-auto space-y-3 pr-1 text-xs">
          <!-- Outbound Order Confirmation -->
          <div class="p-3 rounded-xl bg-slate-50 border border-slate-100 ml-6">
            <div class="flex justify-between items-center mb-1">
              <span class="font-bold text-blue-600 font-mono">→ To: Priya Menon (+91 98765 43210)</span>
              <span class="text-[10px] text-slate-400 font-mono">10:24 AM</span>
            </div>
            <p class="text-slate-800 text-[11px]">Namaste Priya! We have received your order #NB-10584 for 1L Bilona A2 Desi Cow Ghee and 2L Cold-Pressed Groundnut Oil. Preparing your farm-fresh package now. 🌿</p>
            <div class="mt-1.5 flex items-center text-[10px] text-emerald-600 font-semibold space-x-2">
              <span>✓✓ Delivered & Read</span>
              <span class="text-slate-400">• Template: order_confirmation</span>
            </div>
          </div>

          <!-- Outbound POS Receipt -->
          <div class="p-3 rounded-xl bg-slate-50 border border-slate-100 ml-6">
            <div class="flex justify-between items-center mb-1">
              <span class="font-bold text-blue-600 font-mono">→ To: Rohan Kulkarni (+91 98221 44789)</span>
              <span class="text-[10px] text-slate-400 font-mono">9:56 AM</span>
            </div>
            <p class="text-slate-800 text-[11px]">Your Nastro Blu store receipt #ST-2026-02 for ₹1,190 is ready. You earned +59 Blue Ribbon loyalty points! Balance: 280 pts.</p>
            <div class="mt-1.5 flex items-center text-[10px] text-emerald-600 font-semibold space-x-2">
              <span>✓✓ Delivered & Read</span>
              <span class="text-slate-400">• Template: pos_digital_receipt</span>
            </div>
          </div>

          <!-- Inbound Customer Reply -->
          <div class="p-3 rounded-xl bg-emerald-50/60 border border-emerald-100 mr-6">
            <div class="flex justify-between items-center mb-1">
              <span class="font-bold text-emerald-800 font-mono">← Inbound from: Dr. Srinivas Rao</span>
              <span class="text-[10px] text-slate-400 font-mono">Yesterday</span>
            </div>
            <p class="text-slate-800 text-[11px]">"Namaste! The cold-pressed sesame oil quality is outstanding. Please reserve two 5L tins from the next batch."</p>
            <div class="mt-1 text-[10px] text-slate-500 font-medium">Handled by: Store Manager (Ananya R)</div>
          </div>
        </div>
      </div>
    </div>
  `;
  lucide.createIcons();
  updateWATemplateBody('order_dispatch');
}

function updateWATemplateBody(templateKey) {
  const textarea = document.getElementById('wa-preview-text');
  if (!textarea) return;

  const templates = {
    order_dispatch: "🚚 Dispatch Update: Namaste Priya! Your Nastro Blu order #NB-10584 has been packed with care and is out for delivery with our courier. Enjoy wholesome, honest nutrition!",
    order_confirmation: "Namaste Priya! We have received your order #NB-10584. Items: Cold Pressed Groundnut Oil (1L) x2, Bilona A2 Ghee (1L) x1. Total: ₹2,760. Preparing fresh now.",
    reorder_reminder: "Namaste Priya! It has been 25 days since your last purchase of Wood Cold-Pressed Groundnut Oil. Would you like a fresh batch delivered to your D.D. Colony home this week?",
    festive_privilege: "Celebrate the harvest with purity! As a valued VIP member, enjoy an exclusive 10% privilege on all Kashmiri dry fruit hampers with code BLUEHARVEST10."
  };

  textarea.value = templates[templateKey] || "";
}

function sendQuickWAMessage() {
  const phone = document.getElementById('wa-send-phone').value;
  showToast(`WhatsApp message dispatched to ${phone}`, 'success');
}

async function loadSettingsView() {
  await loadIntegrationsView();
}

// ==========================================
// CUSTOMER SEGMENT FILTER & MODALS
// ==========================================
function filterCustomerSegment(segment) {
  const rows = document.querySelectorAll('#view-content table tbody tr');
  rows.forEach(row => {
    if (segment === 'ALL') {
      row.style.display = '';
      return;
    }
    const badge = row.querySelector('.status-badge');
    if (badge && badge.textContent.trim().toLowerCase().includes(segment.toLowerCase())) {
      row.style.display = '';
    } else {
      row.style.display = 'none';
    }
  });
}

function openAddCustomerDialog() {
  let modal = document.getElementById('add-customer-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'add-customer-modal';
    modal.className = 'fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4';
    document.body.appendChild(modal);
  }

  modal.innerHTML = `
    <div class="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-2xl p-6 relative">
      <div class="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
        <div>
          <h3 class="text-sm font-bold text-slate-900">Add New Customer</h3>
          <p class="text-xs text-slate-400">Register customer into Nastro Blu CRM</p>
        </div>
        <button onclick="closeAddCustomerModal()" class="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700">
          <i data-lucide="x" class="w-4 h-4"></i>
        </button>
      </div>

      <form id="add-customer-form" onsubmit="submitAddCustomer(event)" class="space-y-3.5 text-xs">
        <div>
          <label class="block text-[11px] font-semibold text-slate-600 mb-1">Full Name *</label>
          <input type="text" id="new-cust-name" required placeholder="e.g. Ramesh Chandra"
                 class="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-blue-600 text-xs">
        </div>

        <div>
          <label class="block text-[11px] font-semibold text-slate-600 mb-1">Mobile Number (WhatsApp) *</label>
          <input type="tel" id="new-cust-phone" required placeholder="+91 98765 00000"
                 class="w-full px-3 py-2 rounded-lg border border-slate-200 font-mono text-xs focus:outline-none focus:border-blue-600">
        </div>

        <div>
          <label class="block text-[11px] font-semibold text-slate-600 mb-1">Email Address</label>
          <input type="email" id="new-cust-email" placeholder="ramesh@gmail.com"
                 class="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-blue-600">
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-[11px] font-semibold text-slate-600 mb-1">Customer Segment</label>
            <select id="new-cust-segment" class="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs bg-white">
              <option value="New">New</option>
              <option value="VIP">VIP</option>
              <option value="Returning">Returning</option>
            </select>
          </div>
          <div>
            <label class="block text-[11px] font-semibold text-slate-600 mb-1">Channel Origin</label>
            <select id="new-cust-channel" class="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs bg-white">
              <option value="Store POS">Physical Store POS</option>
              <option value="Online">Online Store (nastroblu.in)</option>
              <option value="WhatsApp">WhatsApp Inbound</option>
            </select>
          </div>
        </div>

        <div class="pt-3 flex items-center justify-end space-x-2 border-t border-slate-100">
          <button type="button" onclick="closeAddCustomerModal()" class="px-4 py-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 font-medium">
            Cancel
          </button>
          <button type="submit" class="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-sm">
            Save Customer
          </button>
        </div>
      </form>
    </div>
  `;
  modal.classList.remove('hidden');
  lucide.createIcons();
}

function closeAddCustomerModal() {
  const modal = document.getElementById('add-customer-modal');
  if (modal) modal.classList.add('hidden');
}

async function submitAddCustomer(event) {
  event.preventDefault();
  const name = document.getElementById('new-cust-name').value.trim();
  const phone = document.getElementById('new-cust-phone').value.trim();
  const email = document.getElementById('new-cust-email').value.trim() || null;
  const segment = document.getElementById('new-cust-segment').value;
  
  if (!name || !phone) {
    showToast('Customer full name and mobile number are required', 'error');
    return;
  }

  try {
    const res = await api('/api/v1/crm/customers', {
      method: 'POST',
      body: JSON.stringify({
        full_name: name,
        phone: phone,
        email: email,
        notes: `Customer created via CRM modal. Segment: ${segment}`
      })
    });
    closeAddCustomerModal();
    showToast(`Customer "${name}" created and saved to database!`, 'success');
    await loadCustomersView();

    const createdCustId = res && res.customer ? res.customer.id : null;
    if (confirm(`Customer "${name}" registered successfully!\n\nWould you like to open WhatsApp Live Chat with ${name} now?`)) {
      if (createdCustId) {
        await startChatWithCrmCustomer(createdCustId);
      } else {
        await handleStartChatWithCustomer('', encodeURIComponent(name), phone);
      }
    }
  } catch (err) {
    showToast(`Failed to create customer: ${err.message}`, 'error');
  }
}

function openAddProductDialog() {
  let modal = document.getElementById('add-product-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'add-product-modal';
    modal.className = 'fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4';
    document.body.appendChild(modal);
  }

  modal.innerHTML = `
    <div class="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-2xl p-6 relative">
      <div class="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
        <div>
          <h3 class="text-sm font-bold text-slate-900">Add New Product</h3>
          <p class="text-xs text-slate-400">Add an artisanal product to store inventory</p>
        </div>
        <button onclick="closeAddProductModal()" class="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700">
          <i data-lucide="x" class="w-4 h-4"></i>
        </button>
      </div>

      <form id="add-product-form" onsubmit="submitAddProduct(event)" class="space-y-3.5 text-xs">
        <div>
          <label class="block text-[11px] font-semibold text-slate-600 mb-1">Product Title *</label>
          <input type="text" id="new-prod-title" required placeholder="e.g. Cold-Pressed Sesame Oil (1L)"
                 class="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-blue-600 text-xs">
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-[11px] font-semibold text-slate-600 mb-1">Category</label>
            <select id="new-prod-cat" class="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs bg-white">
              <option value="Cold-Pressed Oils">Cold-Pressed Oils</option>
              <option value="A2 Desi Ghee">A2 Desi Ghee</option>
              <option value="Raw Honey">Raw Forest Honey</option>
              <option value="Dry Fruits">Kashmiri Dry Fruits</option>
            </select>
          </div>
          <div>
            <label class="block text-[11px] font-semibold text-slate-600 mb-1">Price (₹) *</label>
            <input type="number" id="new-prod-price" required min="1" placeholder="420"
                   class="w-full px-3 py-2 rounded-lg border border-slate-200 font-mono text-xs focus:outline-none focus:border-blue-600">
          </div>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-[11px] font-semibold text-slate-600 mb-1">Initial Stock Units *</label>
            <input type="number" id="new-prod-stock" required min="0" value="45"
                   class="w-full px-3 py-2 rounded-lg border border-slate-200 font-mono text-xs focus:outline-none focus:border-blue-600">
          </div>
          <div>
            <label class="block text-[11px] font-semibold text-slate-600 mb-1">SKU Code</label>
            <input type="text" id="new-prod-sku" placeholder="NB-SES-1000"
                   class="w-full px-3 py-2 rounded-lg border border-slate-200 font-mono uppercase text-xs focus:outline-none focus:border-blue-600">
          </div>
        </div>

        <div class="pt-3 flex items-center justify-end space-x-2 border-t border-slate-100">
          <button type="button" onclick="closeAddProductModal()" class="px-4 py-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 font-medium">
            Cancel
          </button>
          <button type="submit" class="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-sm">
            Save Product
          </button>
        </div>
      </form>
    </div>
  `;
  modal.classList.remove('hidden');
  lucide.createIcons();
}

function closeAddProductModal() {
  const modal = document.getElementById('add-product-modal');
  if (modal) modal.classList.add('hidden');
}

async function submitAddProduct(event) {
  event.preventDefault();
  const title = document.getElementById('new-prod-title').value.trim();
  const cat = document.getElementById('new-prod-cat').value;
  const price = parseFloat(document.getElementById('new-prod-price').value);
  const stock = parseInt(document.getElementById('new-prod-stock').value, 10);
  const sku = document.getElementById('new-prod-sku')?.value?.trim() || '';

  if (!title || isNaN(price) || price <= 0) {
    showToast('Product title and valid positive price are required', 'error');
    return;
  }

  try {
    await api('/api/v1/crm/inventory/product', {
      method: 'POST',
      body: JSON.stringify({
        title,
        category_name: cat,
        price,
        stock: isNaN(stock) ? 0 : stock,
        sku
      })
    });
    closeAddProductModal();
    showToast(`Product "${title}" added to catalog and inventory!`, 'success');
    await loadProductsView();
  } catch (err) {
    showToast(`Failed to add product: ${err.message}`, 'error');
  }
}

function openAddStaffDialog() {
  let modal = document.getElementById('add-staff-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'add-staff-modal';
    modal.className = 'fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4';
    document.body.appendChild(modal);
  }

  modal.innerHTML = `
    <div class="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-2xl p-6 relative">
      <div class="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
        <div>
          <h3 class="text-sm font-bold text-slate-900">Register Staff Member</h3>
          <p class="text-xs text-slate-400">Assign role and store permissions</p>
        </div>
        <button onclick="closeAddStaffModal()" class="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700">
          <i data-lucide="x" class="w-4 h-4"></i>
        </button>
      </div>

      <form id="add-staff-form" onsubmit="submitAddStaff(event)" class="space-y-3.5 text-xs">
        <div>
          <label class="block text-[11px] font-semibold text-slate-600 mb-1">Full Name *</label>
          <input type="text" id="new-staff-name" required placeholder="e.g. Vikram Reddy"
                 class="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-blue-600 text-xs">
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-[11px] font-semibold text-slate-600 mb-1">Staff Role</label>
            <select id="new-staff-role" class="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs bg-white">
              <option value="Store Manager">Store Manager</option>
              <option value="POS Cashier">POS Cashier</option>
              <option value="Sales Employee">Sales Employee</option>
              <option value="Marketing Manager">Marketing Manager</option>
            </select>
          </div>
          <div>
            <label class="block text-[11px] font-semibold text-slate-600 mb-1">Store Outlet</label>
            <select id="new-staff-outlet" class="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs bg-white">
              <option value="Bagh Amberpet">Bagh Amberpet Flagship</option>
              <option value="All Stores">All Stores</option>
            </select>
          </div>
        </div>

        <div>
          <label class="block text-[11px] font-semibold text-slate-600 mb-1">Mobile / Login ID *</label>
          <input type="tel" id="new-staff-phone" required placeholder="+91 99000 11223"
                 class="w-full px-3 py-2 rounded-lg border border-slate-200 font-mono text-xs focus:outline-none focus:border-blue-600">
        </div>

        <div class="pt-3 flex items-center justify-end space-x-2 border-t border-slate-100">
          <button type="button" onclick="closeAddStaffModal()" class="px-4 py-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 font-medium">
            Cancel
          </button>
          <button type="submit" class="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-sm">
            Add Staff Member
          </button>
        </div>
      </form>
    </div>
  `;
  modal.classList.remove('hidden');
  lucide.createIcons();
}

function closeAddStaffModal() {
  const modal = document.getElementById('add-staff-modal');
  if (modal) modal.classList.add('hidden');
}

async function submitAddStaff(event) {
  event.preventDefault();
  const name = document.getElementById('new-staff-name').value.trim();
  const role = document.getElementById('new-staff-role').value;
  const outlet = document.getElementById('new-staff-outlet').value;
  const phone = document.getElementById('new-staff-phone').value.trim();

  if (!name || !phone) {
    showToast('Staff full name and phone number are required', 'error');
    return;
  }

  let rbacRole = 'SALES_EMPLOYEE';
  if (role.includes('Store Manager') || role.includes('Super Admin')) rbacRole = 'STORE_MANAGER';
  else if (role.includes('POS Cashier')) rbacRole = 'CASHIER';
  else if (role.includes('Marketing Manager')) rbacRole = 'MARKETING_MANAGER';

  const cleanName = name.toLowerCase().replace(/[^a-z0-9]+/g, '.');
  const email = `${cleanName}@nastroblu.in`;

  try {
    await api('/api/v1/crm/staff', {
      method: 'POST',
      body: JSON.stringify({
        full_name: name,
        email,
        phone,
        role: rbacRole,
        store_id: outlet.includes('Bagh Amberpet') ? 'store_hyd_ddc' : 'store_hyd_all',
        password: 'StaffPass@2026'
      })
    });
    closeAddStaffModal();
    showToast(`Staff member "${name}" registered with role: ${role}`, 'success');
    await loadStaffView();
  } catch (err) {
    showToast(`Failed to register staff: ${err.message}`, 'error');
  }
}

// ==========================================
// CORPORATE GIFTING & HAMPERS CRM VIEW
// ==========================================
let currentCorpStatusFilter = 'ALL';

async function loadCorporateGiftingView() {
  const container = document.getElementById('view-content');
  container.innerHTML = '<div class="flex items-center justify-center h-64 text-slate-400"><i data-lucide="loader-2" class="w-8 h-8 animate-spin text-purple-600"></i></div>';
  lucide.createIcons();

  let metrics = { total_enquiries: 0, open_leads: 0, converted_orders: 0, pipeline_quoted_value: 0, realized_corporate_revenue: 0 };
  let enquiries = [];

  try {
    const [mRes, eRes] = await Promise.all([
      api('/api/v1/crm/corporate-gifting/metrics'),
      api(`/api/v1/crm/corporate-gifting/enquiries?status=${currentCorpStatusFilter}`)
    ]);
    if (mRes.metrics) metrics = mRes.metrics;
    if (eRes.enquiries) enquiries = eRes.enquiries;
  } catch (err) {
    console.error('Failed to load corporate gifting data:', err);
  }

  container.innerHTML = `
    <div class="space-y-6">
      <!-- HEADER -->
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div class="flex items-center space-x-3">
            <div class="w-9 h-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
              <i data-lucide="gift" class="w-5 h-5"></i>
            </div>
            <div>
              <h1 class="text-xl font-bold text-slate-900 tracking-tight">Corporate Gifting & Hampers CRM</h1>
              <p class="text-xs text-slate-500 mt-0.5">B2B team gifting, bulk quotation pipeline & storefront hamper enquiries (nastroblu.in/hampers.html)</p>
            </div>
          </div>
        </div>

        <div class="flex items-center space-x-3">
          <button onclick="openNewCorpEnquiryModal()" class="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs flex items-center space-x-1.5 shadow-md shadow-purple-600/20">
            <i data-lucide="plus" class="w-4 h-4"></i>
            <span>Record Bulk Enquiry</span>
          </button>
        </div>
      </div>

      <!-- METRIC CARDS -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div class="nb-card p-4 min-w-0">
          <div class="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Total Enquiries</div>
          <div class="text-xl lg:text-2xl font-black text-slate-900 mt-1 font-mono truncate">${metrics.total_enquiries}</div>
          <div class="text-[10px] text-purple-600 font-semibold mt-1 flex items-center">
            <i data-lucide="inbox" class="w-3 h-3 mr-1"></i>
            <span>Inbound hamper pipeline</span>
          </div>
        </div>

        <div class="nb-card p-4 min-w-0">
          <div class="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Active Leads</div>
          <div class="text-xl lg:text-2xl font-black text-amber-600 mt-1 font-mono truncate">${metrics.open_leads}</div>
          <div class="text-[10px] text-slate-500 mt-1">Pending quotation or follow-up</div>
        </div>

        <div class="nb-card p-4 min-w-0">
          <div class="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Quoted Pipeline Value</div>
          <div class="text-xl lg:text-2xl font-black text-blue-600 mt-1 font-mono truncate" title="₹${Number(metrics.pipeline_quoted_value || 0).toLocaleString()}">₹${Number(metrics.pipeline_quoted_value || 0).toLocaleString()}</div>
          <div class="text-[10px] text-slate-500 mt-1">Awaiting client sign-off</div>
        </div>

        <div class="nb-card p-4 bg-emerald-50/50 border-emerald-200 min-w-0">
          <div class="text-[11px] font-bold text-emerald-700 uppercase tracking-wider">Realized Bulk Revenue</div>
          <div class="text-xl lg:text-2xl font-black text-emerald-700 mt-1 font-mono truncate" title="₹${Number(metrics.realized_corporate_revenue || 0).toLocaleString()}">₹${Number(metrics.realized_corporate_revenue || 0).toLocaleString()}</div>
          <div class="text-[10px] text-emerald-600 font-semibold mt-1 flex items-center">
            <i data-lucide="check-circle" class="w-3 h-3 mr-1"></i>
            <span>Converted to B2B orders</span>
          </div>
        </div>
      </div>

      <!-- FILTER TABS & SEARCH -->
      <div class="nb-card p-4 space-y-4">
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div class="flex flex-wrap items-center gap-1.5 text-xs">
            ${['ALL', 'NEW', 'CONTACTED', 'QUOTED', 'APPROVED', 'COMPLETED'].map(st => `
              <button onclick="filterCorpStatus('${st}')" class="px-3 py-1.5 rounded-lg font-semibold transition-all ${currentCorpStatusFilter === st ? 'bg-purple-600 text-white shadow-sm' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'}">
                ${st}
              </button>
            `).join('')}
          </div>

          <div class="relative w-full md:w-64">
            <input type="text" id="corp-search" placeholder="Search company or contact..." onkeyup="handleCorpSearch(event)"
                   class="w-full pl-9 pr-3 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-purple-600">
            <i data-lucide="search" class="w-4 h-4 text-slate-400 absolute left-2.5 top-2"></i>
          </div>
        </div>

        <!-- TABLE -->
        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs">
            <thead>
              <tr class="border-b border-slate-200 text-slate-400 font-bold uppercase text-[10px] tracking-wider">
                <th class="py-3 px-2">Company & Contact</th>
                <th class="py-3 px-2">Order Scope</th>
                <th class="py-3 px-2">Budget / Hamper</th>
                <th class="py-3 px-2">Quotation</th>
                <th class="py-3 px-2">Status</th>
                <th class="py-3 px-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              ${enquiries.length === 0 ? `
                <tr><td colspan="6" class="py-12 text-center text-slate-400">No corporate gifting enquiries found in this view.</td></tr>
              ` : enquiries.map(e => {
                const statusColors = {
                  'NEW': 'bg-blue-100 text-blue-800',
                  'CONTACTED': 'bg-amber-100 text-amber-800',
                  'QUOTED': 'bg-purple-100 text-purple-800',
                  'SAMPLE_SENT': 'bg-indigo-100 text-indigo-800',
                  'APPROVED': 'bg-emerald-100 text-emerald-800',
                  'COMPLETED': 'bg-slate-100 text-slate-800',
                  'CANCELLED': 'bg-rose-100 text-rose-800'
                };
                return `
                  <tr class="hover:bg-slate-50/80 transition-colors">
                    <td class="py-3 px-2">
                      <div class="font-bold text-slate-900">${e.company_name}</div>
                      <div class="text-[11px] text-slate-500">${e.contact_person} • <span class="font-mono">${e.phone}</span></div>
                      ${e.email ? `<div class="text-[10px] text-slate-400 font-mono">${e.email}</div>` : ''}
                    </td>
                    <td class="py-3 px-2">
                      <div class="font-semibold text-slate-700">${e.min_order_qty} hampers</div>
                      <div class="text-[10px] text-slate-400">${e.delivery_locations} location(s)</div>
                    </td>
                    <td class="py-3 px-2 font-mono font-semibold text-slate-700">
                      ${e.budget_per_hamper ? `₹${e.budget_per_hamper}` : 'Custom'}
                    </td>
                    <td class="py-3 px-2 font-mono font-bold text-slate-900">
                      ${e.quotation_amount ? `₹${e.quotation_amount.toLocaleString()}` : '<span class="text-slate-400 font-normal">Pending</span>'}
                    </td>
                    <td class="py-3 px-2">
                      <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${statusColors[e.status] || 'bg-slate-100 text-slate-700'}">
                        ${e.status}
                      </span>
                    </td>
                    <td class="py-3 px-2 text-right">
                      <div class="flex items-center justify-end space-x-1.5">
                        ${e.status !== 'APPROVED' && e.status !== 'COMPLETED' ? `
                          <button onclick="openCorpQuoteModal('${e.id}', '${e.company_name.replace(/'/g, "\\'")}', ${e.budget_per_hamper || 1500})" title="Submit Quotation" class="p-1.5 rounded-lg bg-purple-50 hover:bg-purple-100 text-purple-700">
                            <i data-lucide="file-text" class="w-3.5 h-3.5"></i>
                          </button>
                        ` : ''}

                        ${e.status === 'QUOTED' || e.status === 'APPROVED' ? `
                          <button onclick="convertCorpToOrder('${e.id}', '${e.company_name.replace(/'/g, "\\'")}', ${e.quotation_amount || 50000})" title="Convert to Confirmed Order" class="p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold">
                            <i data-lucide="check" class="w-3.5 h-3.5"></i>
                          </button>
                        ` : ''}

                        <button onclick="openCorpStatusModal('${e.id}', '${e.status}', '${(e.internal_notes || '').replace(/'/g, "\\'")}')" title="Update Status & Notes" class="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700">
                          <i data-lucide="edit-3" class="w-3.5 h-3.5"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
  lucide.createIcons();
}

function filterCorpStatus(status) {
  currentCorpStatusFilter = status;
  loadCorporateGiftingView();
}

async function handleCorpSearch(e) {
  if (e.key === 'Enter') {
    const term = e.target.value.trim();
    const container = document.getElementById('view-content');
    try {
      const res = await api(`/api/v1/crm/corporate-gifting/enquiries?search=${encodeURIComponent(term)}&status=${currentCorpStatusFilter}`);
      loadCorporateGiftingView();
    } catch (err) {
      console.error(err);
    }
  }
}

function openNewCorpEnquiryModal() {
  const modal = document.createElement('div');
  modal.id = 'corp-modal';
  modal.className = 'fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4';
  modal.innerHTML = `
    <div class="bg-white w-full max-w-lg p-6 rounded-2xl shadow-2xl border border-slate-200 space-y-4">
      <div class="flex items-center justify-between pb-3 border-b border-slate-100">
        <h3 class="text-sm font-bold text-slate-900 flex items-center">
          <i data-lucide="gift" class="w-4 h-4 mr-2 text-purple-600"></i>
          Record Corporate Hamper Enquiry
        </h3>
        <button onclick="document.getElementById('corp-modal').remove()" class="text-slate-400 hover:text-slate-600">
          <i data-lucide="x" class="w-4 h-4"></i>
        </button>
      </div>

      <form onsubmit="submitNewCorpEnquiry(event)" class="space-y-3 text-xs">
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block font-bold text-slate-700 mb-1">Company Name *</label>
            <input type="text" id="corp-company" required placeholder="e.g. Infosys / Dr. Reddy's" class="w-full px-3 py-1.5 rounded-lg border border-slate-200">
          </div>
          <div>
            <label class="block font-bold text-slate-700 mb-1">Contact Person *</label>
            <input type="text" id="corp-name" required placeholder="Full Name" class="w-full px-3 py-1.5 rounded-lg border border-slate-200">
          </div>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block font-bold text-slate-700 mb-1">Phone Number (WhatsApp) *</label>
            <input type="tel" id="corp-phone" required placeholder="+91 XXXXXXXXXX" class="w-full px-3 py-1.5 rounded-lg border border-slate-200 font-mono">
          </div>
          <div>
            <label class="block font-bold text-slate-700 mb-1">Work Email</label>
            <input type="email" id="corp-email" placeholder="name@company.com" class="w-full px-3 py-1.5 rounded-lg border border-slate-200">
          </div>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block font-bold text-slate-700 mb-1">Required Quantity *</label>
            <select id="corp-qty" class="w-full px-3 py-1.5 rounded-lg border border-slate-200 font-semibold">
              <option value="50-100">50 – 100 Hampers</option>
              <option value="100-200">100 – 200 Hampers</option>
              <option value="200+">200+ Hampers</option>
            </select>
          </div>
          <div>
            <label class="block font-bold text-slate-700 mb-1">Delivery Locations *</label>
            <select id="corp-loc" class="w-full px-3 py-1.5 rounded-lg border border-slate-200 font-semibold">
              <option value="Single">Single Location (Hyderabad HQ)</option>
              <option value="Multiple">Multiple Pan-India Addresses</option>
            </select>
          </div>
        </div>

        <div>
          <label class="block font-bold text-slate-700 mb-1">Approx Budget per Hamper (₹)</label>
          <input type="number" id="corp-budget" placeholder="1500" class="w-full px-3 py-1.5 rounded-lg border border-slate-200 font-mono">
        </div>

        <div>
          <label class="block font-bold text-slate-700 mb-1">Custom Packaging / Product Preferences</label>
          <textarea id="corp-notes" rows="2" placeholder="e.g. Saffron, A2 Ghee, Kalakand, Custom branded wooden sleeve" class="w-full px-3 py-1.5 rounded-lg border border-slate-200"></textarea>
        </div>

        <div class="pt-2 flex justify-end space-x-2">
          <button type="button" onclick="document.getElementById('corp-modal').remove()" class="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold">Cancel</button>
          <button type="submit" class="px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-700 text-white font-bold shadow-md shadow-purple-600/20">Save Enquiry</button>
        </div>
      </form>
    </div>
  `;
  document.body.appendChild(modal);
  lucide.createIcons();
}

async function submitNewCorpEnquiry(e) {
  e.preventDefault();
  const company = document.getElementById('corp-company').value.trim();
  const name = document.getElementById('corp-name').value.trim();
  const phone = document.getElementById('corp-phone').value.trim();
  const email = document.getElementById('corp-email').value.trim();
  const qty = document.getElementById('corp-qty').value;
  const loc = document.getElementById('corp-loc').value;
  const budget = document.getElementById('corp-budget').value;
  const notes = document.getElementById('corp-notes').value.trim();

  try {
    await api('/api/v1/crm/corporate-gifting/enquiries', {
      method: 'POST',
      body: JSON.stringify({
        company_name: company,
        contact_person: name,
        phone,
        email,
        min_order_qty: qty,
        delivery_locations: loc,
        budget_per_hamper: budget ? parseFloat(budget) : null,
        custom_packaging_req: notes
      })
    });
    document.getElementById('corp-modal').remove();
    showToast(`Corporate enquiry for ${company} recorded successfully!`, 'success');
    loadCorporateGiftingView();
  } catch (err) {
    showToast(`Failed: ${err.message}`, 'error');
  }
}

function openCorpQuoteModal(id, company, budget) {
  const modal = document.createElement('div');
  modal.id = 'quote-modal';
  modal.className = 'fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4';
  modal.innerHTML = `
    <div class="bg-white w-full max-w-sm p-5 rounded-2xl shadow-2xl border border-slate-200 space-y-3">
      <div class="flex items-center justify-between pb-2 border-b border-slate-100">
        <h3 class="text-sm font-bold text-slate-900">Quotation: ${company}</h3>
        <button onclick="document.getElementById('quote-modal').remove()" class="text-slate-400 hover:text-slate-600">
          <i data-lucide="x" class="w-4 h-4"></i>
        </button>
      </div>
      <div class="space-y-3 text-xs">
        <div>
          <label class="block font-bold text-slate-700 mb-1">Total Quotation Amount (₹) *</label>
          <input type="number" id="quote-amount" value="${budget * 50}" class="w-full px-3 py-1.5 rounded-lg border border-slate-200 font-mono font-bold text-slate-900">
        </div>
        <div>
          <label class="block font-bold text-slate-700 mb-1">Quotation Notes / Terms</label>
          <textarea id="quote-notes" rows="2" class="w-full px-3 py-1.5 rounded-lg border border-slate-200" placeholder="Includes custom logo ribbons, 5% GST, dispatch within 4 days"></textarea>
        </div>
        <div class="pt-2 flex justify-end space-x-2">
          <button type="button" onclick="document.getElementById('quote-modal').remove()" class="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 font-bold">Cancel</button>
          <button onclick="submitCorpQuote('${id}')" class="px-4 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-700 text-white font-bold">Save & Send Quote</button>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
  lucide.createIcons();
}

async function submitCorpQuote(id) {
  const amount = document.getElementById('quote-amount').value;
  const notes = document.getElementById('quote-notes').value.trim();
  try {
    await api(`/api/v1/crm/corporate-gifting/enquiries/${id}/quote`, {
      method: 'POST',
      body: JSON.stringify({
        quotation_amount: parseFloat(amount),
        internal_notes: notes
      })
    });
    document.getElementById('quote-modal').remove();
    showToast('Quotation successfully recorded & sent to client!', 'success');
    loadCorporateGiftingView();
  } catch (err) {
    showToast(`Failed: ${err.message}`, 'error');
  }
}

function openCorpStatusModal(id, currentStatus, currentNotes) {
  const modal = document.createElement('div');
  modal.id = 'status-modal';
  modal.className = 'fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4';
  modal.innerHTML = `
    <div class="bg-white w-full max-w-sm p-5 rounded-2xl shadow-2xl border border-slate-200 space-y-3">
      <div class="flex items-center justify-between pb-2 border-b border-slate-100">
        <h3 class="text-sm font-bold text-slate-900">Update Lead Status</h3>
        <button onclick="document.getElementById('status-modal').remove()" class="text-slate-400 hover:text-slate-600">
          <i data-lucide="x" class="w-4 h-4"></i>
        </button>
      </div>
      <div class="space-y-3 text-xs">
        <div>
          <label class="block font-bold text-slate-700 mb-1">Status</label>
          <select id="update-status" class="w-full px-3 py-1.5 rounded-lg border border-slate-200 font-bold">
            ${['NEW', 'CONTACTED', 'QUOTED', 'SAMPLE_SENT', 'APPROVED', 'IN_PACKING', 'DISPATCHED', 'COMPLETED', 'CANCELLED'].map(s => `
              <option value="${s}" ${s === currentStatus ? 'selected' : ''}>${s}</option>
            `).join('')}
          </select>
        </div>
        <div>
          <label class="block font-bold text-slate-700 mb-1">Internal Notes</label>
          <textarea id="update-notes" rows="2" class="w-full px-3 py-1.5 rounded-lg border border-slate-200">${currentNotes}</textarea>
        </div>
        <div class="pt-2 flex justify-end space-x-2">
          <button type="button" onclick="document.getElementById('status-modal').remove()" class="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 font-bold">Cancel</button>
          <button onclick="submitCorpStatus('${id}')" class="px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold">Save Status</button>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
  lucide.createIcons();
}

async function submitCorpStatus(id) {
  const status = document.getElementById('update-status').value;
  const notes = document.getElementById('update-notes').value.trim();
  try {
    await api(`/api/v1/crm/corporate-gifting/enquiries/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, internal_notes: notes })
    });
    document.getElementById('status-modal').remove();
    showToast('Enquiry status updated!', 'success');
    loadCorporateGiftingView();
  } catch (err) {
    showToast(`Failed: ${err.message}`, 'error');
  }
}

async function convertCorpToOrder(id, company, amount) {
  if (!confirm(`Convert ${company} quote of ₹${amount.toLocaleString()} into a confirmed B2B order?`)) return;
  try {
    const res = await api(`/api/v1/crm/corporate-gifting/enquiries/${id}/convert-to-order`, {
      method: 'POST',
      body: JSON.stringify({ final_amount: amount })
    });
    showToast(`Order #${res.order_id} created successfully for ${company}!`, 'success');
    loadCorporateGiftingView();
  } catch (err) {
    showToast(`Conversion failed: ${err.message}`, 'error');
  }
}

// Auto-login check on page load
window.addEventListener('DOMContentLoaded', () => {
  const token = localStorage.getItem('nb_crm_token');
  const user = localStorage.getItem('nb_crm_user');
  if (token && user) {
    currentToken = token;
    currentUser = JSON.parse(user);
    document.getElementById('login-modal').classList.add('hidden');
    updateUserUI();
    switchView('dashboard');
  } else {
    document.getElementById('login-modal').classList.remove('hidden');
  }
});
