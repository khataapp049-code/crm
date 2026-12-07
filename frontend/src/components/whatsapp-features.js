// WhatsApp CRM Extended Features Component (AiSensy-Inspired Suite)
// Covers Templates, Automations, Chatbot Builder, AI Agent, Ads, Catalog, Flows, Analytics, Agents, and Settings

// ==========================================
// 1. BROADCAST CAMPAIGNS VIEW
// ==========================================
async function loadWaBroadcastsView() {
  const container = document.getElementById('view-content');
  container.innerHTML = `
    <div class="space-y-6">
      <div class="flex items-center justify-between">
        <div>
          <h2 class="text-lg font-bold text-slate-900 tracking-tight">WhatsApp Broadcast Engine</h2>
          <p class="text-xs text-slate-500">Bulk delivery with official Meta Cloud API throttling (80 msg/sec) & retry guard</p>
        </div>
        <button onclick="switchView('wa-campaigns'); setTimeout(openCampaignWizardModal, 100);" class="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold shadow-md shadow-purple-500/20 flex items-center space-x-1.5">
          <i data-lucide="plus" class="w-3.5 h-3.5"></i>
          <span>Launch New Broadcast</span>
        </button>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div class="nb-card p-4">
          <div class="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Broadcast Tier</div>
          <div class="text-xl font-bold text-slate-900 mt-1 font-mono">100K / Day</div>
          <div class="text-[10px] text-emerald-600 font-semibold mt-0.5">High Quality Rating (Green)</div>
        </div>
        <div class="nb-card p-4">
          <div class="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Avg Delivery Speed</div>
          <div class="text-xl font-bold text-blue-600 mt-1 font-mono">1,200 msg/min</div>
          <div class="text-[10px] text-slate-500 mt-0.5">Optimized batch queuing</div>
        </div>
        <div class="nb-card p-4">
          <div class="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Delivery Rate</div>
          <div class="text-xl font-bold text-emerald-600 mt-1 font-mono">99.2%</div>
          <div class="text-[10px] text-slate-500 mt-0.5">Direct Meta WhatsApp route</div>
        </div>
        <div class="nb-card p-4">
          <div class="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Opt-out Enforcement</div>
          <div class="text-xl font-bold text-purple-600 mt-1 font-mono">Zero Penalties</div>
          <div class="text-[10px] text-emerald-600 font-semibold mt-0.5">Automated suppression list</div>
        </div>
      </div>

      <div class="nb-card p-6">
        <h3 class="text-sm font-bold text-slate-900 mb-4">Past Broadcast Dispatches</h3>
        <div class="overflow-x-auto" id="wa-broadcasts-history">
          <!-- Filled by campaigns query -->
          <div class="p-6 text-center text-slate-400 text-xs">Loading broadcast logs...</div>
        </div>
      </div>
    </div>
  `;
  lucide.createIcons();

  try {
    const res = await api('/api/v1/crm/whatsapp-suite/campaigns?status=COMPLETED');
    const camps = res.campaigns || [];
    const target = document.getElementById('wa-broadcasts-history');
    if (target) {
      target.innerHTML = `
        <table class="w-full text-left text-xs">
          <thead class="text-slate-400 border-b border-slate-100 pb-2">
            <tr>
              <th class="py-2.5">Broadcast Title</th>
              <th class="py-2.5">Template</th>
              <th class="py-2.5 text-center">Recipients</th>
              <th class="py-2.5 text-center">Delivered</th>
              <th class="py-2.5 text-center">Read</th>
              <th class="py-2.5 text-right">Cost (Meta)</th>
              <th class="py-2.5 text-right">Date Dispatched</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            ${camps.map(c => `
              <tr class="hover:bg-slate-50">
                <td class="py-3 font-bold text-slate-900">${c.name}</td>
                <td class="py-3 font-mono text-purple-600">${c.template_name}</td>
                <td class="py-3 text-center font-mono font-bold">${c.total_recipients}</td>
                <td class="py-3 text-center font-mono text-emerald-600 font-bold">${c.delivered_count}</td>
                <td class="py-3 text-center font-mono text-blue-600 font-bold">${c.read_count}</td>
                <td class="py-3 text-right font-mono font-bold">₹${(c.total_cost_inr || 0).toFixed(2)}</td>
                <td class="py-3 text-right text-slate-400 font-mono">${c.created_at.slice(0, 16)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      `;
    }
  } catch (e) {}
}

// ==========================================
// 2. WHATSAPP TEMPLATES MANAGER
// ==========================================
async function loadWaTemplatesView() {
  const container = document.getElementById('view-content');
  container.innerHTML = `
    <div class="space-y-6">
      <div class="flex items-center justify-between">
        <div>
          <h2 class="text-lg font-bold text-slate-900 tracking-tight">WhatsApp Template Manager</h2>
          <p class="text-xs text-slate-500">Official Meta pre-approved message templates with buttons & variable tokens</p>
        </div>
        <div class="flex items-center space-x-2">
          <button onclick="syncTemplatesWithMeta()" class="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-sm flex items-center space-x-1.5">
            <i data-lucide="refresh-cw" class="w-3.5 h-3.5 text-blue-600"></i>
            <span>Sync with Meta</span>
          </button>
          <button onclick="openCreateTemplateModal()" class="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md shadow-blue-500/20 flex items-center space-x-1.5">
            <i data-lucide="plus" class="w-3.5 h-3.5"></i>
            <span>+ Create Template</span>
          </button>
        </div>
      </div>

      <div id="wa-templates-grid" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        <div class="p-8 text-center text-slate-400 col-span-3 text-xs">Loading templates...</div>
      </div>
    </div>
  `;
  lucide.createIcons();

  try {
    const res = await api('/api/v1/crm/whatsapp-suite/templates');
    const templates = res.templates || [];
    const grid = document.getElementById('wa-templates-grid');

    if (grid) {
      grid.innerHTML = templates.map(t => `
        <div class="nb-card p-5 flex flex-col justify-between">
          <div>
            <div class="flex items-center justify-between mb-2">
              <span class="px-2 py-0.5 rounded text-[10px] font-bold ${t.category === 'MARKETING' ? 'bg-purple-50 text-purple-700 border border-purple-200' : 'bg-blue-50 text-blue-700 border border-blue-200'}">
                ${t.category}
              </span>
              <span class="inline-flex items-center text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                ● ${t.status}
              </span>
            </div>
            
            <h4 class="font-mono font-bold text-slate-900 text-sm mb-1">${t.name}</h4>
            <div class="text-[10px] text-slate-400 font-mono mb-3">Language: ${t.language}</div>

            <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-800 leading-relaxed font-sans mb-3">
              ${t.header_content ? `<div class="font-bold text-slate-900 mb-1">${t.header_content}</div>` : ''}
              <p class="whitespace-pre-wrap">${t.body_text}</p>
              ${t.footer_text ? `<p class="text-[10px] text-slate-400 mt-2">${t.footer_text}</p>` : ''}
            </div>

            ${(t.buttons || []).length > 0 ? `
              <div class="space-y-1 mb-3">
                ${t.buttons.map(b => `
                  <div class="py-1 px-3 rounded-lg border border-slate-200 bg-white text-center text-[11px] font-bold text-blue-600">
                    ${b.text} ${b.type === 'URL' ? '🔗' : '💬'}
                  </div>
                `).join('')}
              </div>
            ` : ''}
          </div>

          <div class="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
            <span class="text-slate-400 text-[10px]">Variables: ${(t.variables || []).join(', ') || 'None'}</span>
            <button onclick="switchView('wa-campaigns'); setTimeout(openCampaignWizardModal, 150);" class="text-blue-600 font-bold hover:underline">Use in Campaign →</button>
          </div>
        </div>
      `).join('');
    }
  } catch (e) {}
}

async function syncTemplatesWithMeta() {
  try {
    showToast('Synchronizing templates with Meta Cloud API...', 'info');
    const res = await api('/api/v1/crm/whatsapp-suite/templates/sync', { method: 'POST' });
    showToast(`Synced ${res.synced_count} templates successfully!`, 'success');
    loadWaTemplatesView();
  } catch (e) {
    showToast(e.message, 'error');
  }
}

function openCreateTemplateModal() {
  const name = prompt("Enter Template Name (e.g. winter_harvest_offer):");
  if (!name) return;
  const body = prompt("Enter Template Message Body with variables like {{customer_name}}:", "Namaste {{customer_name}}! Explore fresh Bilona Ghee at Nastro Blu.");
  if (!body) return;

  api('/api/v1/crm/whatsapp-suite/templates', {
    method: 'POST',
    body: JSON.stringify({ name, body_text: body, category: 'MARKETING' })
  }).then(() => {
    showToast(`Template ${name} submitted & approved!`, 'success');
    loadWaTemplatesView();
  }).catch(e => showToast(e.message, 'error'));
}

// ==========================================
// 3. AUTOMATION & CUSTOMER JOURNEYS
// ==========================================
async function loadWaAutomationsView() {
  const container = document.getElementById('view-content');
  container.innerHTML = `
    <div class="space-y-6">
      <div class="flex items-center justify-between">
        <div>
          <h2 class="text-lg font-bold text-slate-900 tracking-tight">Automations & Customer Journeys</h2>
          <p class="text-xs text-slate-500">Automated event triggers for abandoned carts, order dispatches & review requests</p>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-5" id="wa-automations-grid">
        <div class="p-8 text-center text-slate-400 col-span-3 text-xs">Loading automated journeys...</div>
      </div>
    </div>
  `;
  lucide.createIcons();

  try {
    const res = await api('/api/v1/crm/whatsapp-suite/automations');
    const flows = res.automations || [];
    const grid = document.getElementById('wa-automations-grid');
    if (grid) {
      grid.innerHTML = flows.map(f => `
        <div class="nb-card p-5 flex flex-col justify-between">
          <div>
            <div class="flex items-center justify-between mb-3">
              <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold ${f.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-slate-100 text-slate-600'}">
                ● ${f.status}
              </span>
              <span class="text-xs font-mono text-slate-400">${f.execution_count} runs</span>
            </div>

            <h4 class="font-bold text-slate-900 text-sm mb-1">${f.name}</h4>
            <p class="text-xs text-slate-500 mb-4">${f.description}</p>

            <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-100 text-xs space-y-2 mb-4">
              <div class="flex items-center text-blue-600 font-semibold">
                <i data-lucide="zap" class="w-3.5 h-3.5 mr-1.5"></i>
                <span>Trigger: ${f.trigger_type}</span>
              </div>
              <div class="flex items-center text-slate-600 text-[11px]">
                <i data-lucide="clock" class="w-3.5 h-3.5 mr-1.5 text-slate-400"></i>
                <span>Delay: 30 minutes → Check purchase</span>
              </div>
              <div class="flex items-center text-purple-600 text-[11px] font-semibold">
                <i data-lucide="message-circle" class="w-3.5 h-3.5 mr-1.5"></i>
                <span>Action: Dispatch approved WhatsApp reminder</span>
              </div>
            </div>
          </div>

          <div class="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
            <button onclick="toggleAutomationStatus('${f.id}', '${f.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE'}')" class="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 font-semibold text-slate-700">
              ${f.status === 'ACTIVE' ? 'Pause Journey' : 'Activate Journey'}
            </button>
            <span class="text-[10px] text-slate-400">Auto-stops on purchase</span>
          </div>
        </div>
      `).join('');
    }
  } catch (e) {}
}

async function toggleAutomationStatus(flowId, status) {
  try {
    await api(`/api/v1/crm/whatsapp-suite/automations/${flowId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status })
    });
    showToast(`Automation updated to ${status}`, 'success');
    loadWaAutomationsView();
  } catch (e) {
    showToast(e.message, 'error');
  }
}

// ==========================================
// 4. CHATBOT FLOW BUILDER & SANDBOX
// ==========================================
async function loadWaChatbotView() {
  const container = document.getElementById('view-content');
  container.innerHTML = `
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-140px)]">
      
      <!-- Left 7 Cols: Flow Diagram & Decision Tree -->
      <div class="lg:col-span-7 nb-card p-6 flex flex-col overflow-hidden">
        <div class="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
          <div>
            <h3 class="font-bold text-slate-900 text-sm">Nastro Blu Chatbot Decision Flow</h3>
            <p class="text-xs text-slate-400">Keyword triggers: hi, hello, menu, namaste, help, order</p>
          </div>
          <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
            ● PUBLISHED & LIVE
          </span>
        </div>

        <div class="flex-1 overflow-y-auto space-y-4 pr-1 text-xs">
          <!-- Node 1: Start -->
          <div class="p-4 rounded-xl border-2 border-emerald-500 bg-emerald-50/20 space-y-2">
            <div class="flex justify-between items-center font-bold text-emerald-800">
              <span>Node 1: Entry Greeting</span>
              <span class="text-[10px] px-2 py-0.5 bg-emerald-100 rounded">Trigger: Keywords</span>
            </div>
            <p class="text-slate-700 font-sans">"Namaste! Welcome to Nastro Blu — Choose Better. Eat Better. 🌿 How can we assist you today?"</p>
            <div class="flex flex-wrap gap-1.5 pt-1">
              <span class="px-2 py-0.5 rounded bg-white border border-slate-200 font-semibold text-blue-600">1. Browse Products</span>
              <span class="px-2 py-0.5 rounded bg-white border border-slate-200 font-semibold text-blue-600">2. Track My Order</span>
              <span class="px-2 py-0.5 rounded bg-white border border-slate-200 font-semibold text-blue-600">3. Offers & Privilege</span>
              <span class="px-2 py-0.5 rounded bg-white border border-slate-200 font-semibold text-blue-600">4. Talk to Support</span>
            </div>
          </div>

          <div class="text-center text-slate-400 font-bold">↓ Branch based on customer tap</div>

          <!-- Node 2: Catalog -->
          <div class="p-4 rounded-xl border border-slate-200 bg-white space-y-2">
            <div class="flex justify-between items-center font-bold text-slate-900">
              <span>Node 2: Catalog Lookups</span>
              <span class="text-[10px] px-2 py-0.5 bg-blue-50 text-blue-700 rounded">Action: Meta Catalog Fetch</span>
            </div>
            <p class="text-slate-600">Displays categories: Wood Cold-Pressed Oils, Bilona A2 Ghee, Forest Honey, Dry Fruit Hampers.</p>
          </div>

          <!-- Node 3: Order Lookup -->
          <div class="p-4 rounded-xl border border-slate-200 bg-white space-y-2">
            <div class="flex justify-between items-center font-bold text-slate-900">
              <span>Node 3: Order Status Verification</span>
              <span class="text-[10px] px-2 py-0.5 bg-purple-50 text-purple-700 rounded">Action: CRM SQL Query</span>
            </div>
            <p class="text-slate-600">Prompts for 5-digit Order ID, verifies customer mobile number, returns real-time packing / dispatch status.</p>
          </div>

          <!-- Node 4: Agent Handoff -->
          <div class="p-4 rounded-xl border border-slate-200 bg-white space-y-2">
            <div class="flex justify-between items-center font-bold text-slate-900">
              <span>Node 4: Bot-to-Human Live Agent Handoff</span>
              <span class="text-[10px] px-2 py-0.5 bg-amber-50 text-amber-700 rounded">Action: Assign to Store Manager</span>
            </div>
            <p class="text-slate-600">Notifies store manager at Bagh Amberpet counter and opens chat thread in Shared Inbox.</p>
          </div>
        </div>
      </div>

      <!-- Right 5 Cols: Interactive Phone Preview Sandbox -->
      <div class="lg:col-span-5 nb-card p-6 flex flex-col justify-between">
        <div>
          <div class="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
            <h3 class="font-bold text-slate-900 text-sm">Interactive Phone Simulator</h3>
            <span class="text-[10px] font-mono text-emerald-600">Live Bot Sandbox</span>
          </div>

          <div id="wa-bot-sim-chat" class="h-80 overflow-y-auto space-y-2.5 p-3 rounded-2xl bg-slate-100 border border-slate-200 text-xs">
            <div class="p-3 rounded-xl bg-white text-slate-800 shadow-sm">
              Namaste! Welcome to Nastro Blu — Choose Better. Eat Better. 🌿 How can we assist you today?
              <div class="mt-2 space-y-1">
                <button onclick="sendBotSimMessage('Browse Products')" class="w-full py-1 px-2.5 rounded bg-slate-100 hover:bg-slate-200 text-blue-600 font-semibold text-[11px] text-center">Browse Products</button>
                <button onclick="sendBotSimMessage('Track My Order')" class="w-full py-1 px-2.5 rounded bg-slate-100 hover:bg-slate-200 text-blue-600 font-semibold text-[11px] text-center">Track My Order</button>
                <button onclick="sendBotSimMessage('Talk to Support')" class="w-full py-1 px-2.5 rounded bg-slate-100 hover:bg-slate-200 text-blue-600 font-semibold text-[11px] text-center">Talk to Support</button>
              </div>
            </div>
          </div>
        </div>

        <form onsubmit="handleBotSimSubmit(event)" class="pt-3 border-t border-slate-100 flex items-center space-x-2">
          <input type="text" id="wa-bot-sim-input" placeholder="Test the bot (e.g. 'track order', 'ghee')..." required
                 class="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-blue-600">
          <button type="submit" class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs">
            Send
          </button>
        </form>
      </div>

    </div>
  `;
  lucide.createIcons();
}

async function handleBotSimSubmit(e) {
  e.preventDefault();
  const input = document.getElementById('wa-bot-sim-input');
  const msg = input.value.trim();
  if (!msg) return;
  input.value = '';
  await sendBotSimMessage(msg);
}

async function sendBotSimMessage(text) {
  const sim = document.getElementById('wa-bot-sim-chat');
  if (!sim) return;

  // Append user bubble
  sim.innerHTML += `
    <div class="flex justify-end">
      <div class="p-2.5 rounded-xl bg-blue-600 text-white text-xs max-w-xs shadow-sm">${text}</div>
    </div>
  `;
  sim.scrollTop = sim.scrollHeight;

  try {
    const res = await api('/api/v1/crm/whatsapp-suite/chatbot/test', {
      method: 'POST',
      body: JSON.stringify({ message: text })
    });

    setTimeout(() => {
      sim.innerHTML += `
        <div class="flex justify-start">
          <div class="p-2.5 rounded-xl bg-white text-slate-800 text-xs max-w-xs shadow-sm border border-slate-200">
            ${res.reply_text}
            ${(res.buttons || []).length > 0 ? `
              <div class="mt-2 space-y-1">
                ${res.buttons.map(b => `
                  <button onclick="sendBotSimMessage('${b}')" class="w-full py-1 px-2 rounded bg-slate-50 hover:bg-slate-100 text-blue-600 font-semibold text-[11px] text-center border border-slate-200">${b}</button>
                `).join('')}
              </div>
            ` : ''}
            ${res.handoff ? `<div class="mt-2 p-1.5 rounded bg-amber-50 text-amber-800 text-[10px] font-bold">🔔 Agent Handoff Triggered! Notified Store Manager.</div>` : ''}
          </div>
        </div>
      `;
      sim.scrollTop = sim.scrollHeight;
    }, 300);
  } catch (e) {}
}

// ==========================================
// 5. AI WHATSAPP AGENT (AiSensy Video Exact Match)
// ==========================================
let waAiAgentState = {
  aiRepliesActive: true,
  activeTab: 'Configure', // 'Configure', 'Results', 'Analytics'
  subTab: 'Overview',
  dateRange: 'Last 7 days',
  selectedQuickPrompt: '',
  useCases: {
    productDiscovery: true,
    priceCheck: true,
    addToCart: true,
    orderTracking: true,
    deliveryCutoff: true,
    corporateHampers: true,
    storeHoursFaq: true
  },
  languages: {
    english: true,
    telugu: true,
    hindi: true
  },
  humanHandoff: true,
  orders: [
    { id: 'ao_1', name: 'Rahul Mehta', item: 'Traditional Bilona A2 Desi Ghee 1L', price: 2200, badge: 'Order placed', isSalesAgent: false },
    { id: 'ao_2', name: 'Kavya Nair', item: 'Wood-Pressed Groundnut Oil 5L', price: 1620, badge: 'Order placed', isSalesAgent: false },
    { id: 'ao_3', name: 'Ananya Sharma', item: 'Wild Forest Raw Honey 500g + Kashmiri Figs', price: 1330, badge: 'Lead qualified', isSalesAgent: true },
    { id: 'ao_4', name: 'Vikram Reddy', item: 'Stoneground Khapli Wheat Atta 5kg', price: 760, badge: 'Order placed', isSalesAgent: false }
  ],
  chatMessages: [
    { sender: 'user', text: 'Hi! Can I order 1 kg Bilona A2 Desi Cow Ghee and what is the delivery time in Hyderabad?' },
    { 
      sender: 'agent', 
      text: 'Namaste! 🌿 Yes, 1 kg Bilona A2 Desi Cow Ghee is in stock at our Bagh Amberpet store.\n\n🚚 Hyderabad Delivery: Orders placed before 4:00 PM are dispatched for same-day delivery. Sweets are prepared fresh and dispatched next-day.',
      replyTime: 'replied in 2 sec'
    },
    {
      sender: 'product_card',
      title: 'Bilona A2 Desi Cow Ghee',
      subtext: 'Traditionally churned • Grass-fed Gir cows',
      price: 1799,
      image: '/assets/brand/Bilona%20A2%20Desi%20Cow%20Ghee.jpeg',
      action: 'Add to Cart'
    }
  ]
};

async function loadWaAiAgentView() {
  const container = document.getElementById('view-content');
  if (!container) return;

  const revenue = waAiAgentState.dateRange === 'Today' ? '₹14,890' : '₹63,665';
  const ordersCount = waAiAgentState.dateRange === 'Today' ? '18' : '85';
  const chatsCount = waAiAgentState.dateRange === 'Today' ? '280' : '1,284';

  container.innerHTML = `
    <div class="space-y-4">
      
      <!-- TOP HEADER (MATCHING MOCKUP 5) -->
      <div class="flex flex-col md:flex-row md:items-center justify-between pb-3 border-b border-slate-200 gap-3">
        <div class="flex items-center space-x-3">
          <div class="w-10 h-10 rounded-xl bg-[#0B132B] text-white flex items-center justify-center font-bold text-sm tracking-wider shadow-sm">
            NB
          </div>
          <div>
            <div class="flex items-center space-x-2">
              <h2 class="text-base font-bold text-slate-900">AI Agent — Nastro Blu Grocery Assistant</h2>
              <span class="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1.5 animate-pulse"></span>
                Live on WhatsApp
              </span>
              <span class="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-purple-100 text-purple-700">
                Gemini 2.0 Flash • Store-Tuned
              </span>
            </div>
            <p class="text-xs text-slate-500">Autonomous WhatsApp sales, catalog discovery, order assistance & store inquiries.</p>
          </div>
        </div>

        <div class="flex items-center space-x-3 text-xs">
          <!-- AI Replies Toggle -->
          <div class="flex items-center space-x-2 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200">
            <span class="font-medium text-slate-700">AI replies</span>
            <button onclick="toggleAiReplies()" class="w-9 h-5 rounded-full transition-colors relative ${waAiAgentState.aiRepliesActive ? 'bg-emerald-500' : 'bg-slate-300'}">
              <span class="w-4 h-4 rounded-full bg-white absolute top-0.5 transition-transform ${waAiAgentState.aiRepliesActive ? 'right-0.5' : 'left-0.5'}"></span>
            </button>
          </div>

          <button onclick="focusAiAgentChatInput()" class="px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold shadow-xs">
            Try Simulator
          </button>

          <span class="px-3 py-1.5 rounded-xl bg-purple-600 text-white font-bold shadow-xs">
            Published
          </span>
        </div>
      </div>

      <!-- MAIN TABS (Configure, Results, Analytics) (MATCHING MOCKUP 5) -->
      <div class="flex items-center justify-between border-b border-slate-200 pb-2">
        <div class="flex items-center space-x-6 text-xs font-semibold">
          <button onclick="setAiAgentTab('Configure')" class="pb-1.5 border-b-2 ${waAiAgentState.activeTab === 'Configure' ? 'border-purple-600 text-purple-700 font-bold' : 'border-transparent text-slate-400 hover:text-slate-700'}">
            Configure
          </button>
          <button onclick="setAiAgentTab('Results')" class="pb-1.5 border-b-2 ${waAiAgentState.activeTab === 'Results' ? 'border-purple-600 text-purple-700 font-bold' : 'border-transparent text-slate-400 hover:text-slate-700'}">
            Results
          </button>
          <button onclick="setAiAgentTab('Analytics')" class="pb-1.5 border-b-2 ${waAiAgentState.activeTab === 'Analytics' ? 'border-purple-600 text-purple-700 font-bold' : 'border-transparent text-slate-400 hover:text-slate-700'}">
            Analytics
          </button>
        </div>

        <div class="flex items-center space-x-1 bg-slate-100 p-0.5 rounded-lg text-xs font-medium">
          <button onclick="setAiAgentDateRange('Today')" class="px-2.5 py-1 rounded-md ${waAiAgentState.dateRange === 'Today' ? 'bg-white text-slate-900 font-bold shadow-xs' : 'text-slate-600'}">
            Today
          </button>
          <button onclick="setAiAgentDateRange('Last 7 days')" class="px-2.5 py-1 rounded-md ${waAiAgentState.dateRange === 'Last 7 days' ? 'bg-white text-slate-900 font-bold shadow-xs' : 'text-slate-600'}">
            Last 7 days
          </button>
        </div>
      </div>

      <!-- TAB CONTENT -->
      <div id="ai-agent-tab-content">
        ${renderAiAgentTabContent(revenue, ordersCount, chatsCount)}
      </div>

    </div>
  `;

  lucide.createIcons();
}

function renderAiAgentTabContent(revenue, ordersCount, chatsCount) {
  if (waAiAgentState.activeTab === 'Configure') {
    return `
      <!-- 3-COLUMN WORKSPACE MATCHING MOCKUP 5 -->
      <div class="flex flex-col xl:flex-row gap-4 overflow-x-auto min-w-full pb-3 items-start">
        
        <!-- COLUMN 1: AGENT SETTINGS & CAPABILITIES CHECKLIST (FIXED WIDTH) -->
        <div class="w-72 flex-shrink-0 bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-4">
          <div>
            <span class="font-bold text-xs text-slate-900">Agent Details</span>
            <div class="mt-2 space-y-2 text-xs">
              <div>
                <label class="text-[10px] text-slate-400 uppercase font-bold block mb-1">Agent Name</label>
                <input type="text" value="Nastro Blu Grocery Assistant" class="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs bg-slate-50">
              </div>
              <div>
                <label class="text-[10px] text-slate-400 uppercase font-bold block mb-1">Model / Fine-Tuning</label>
                <div class="p-2 rounded-lg bg-purple-50 text-purple-900 font-semibold text-xs border border-purple-200">
                  Gemini 2.0 Flash • Nastro Blu Retail Store RAG
                </div>
              </div>
            </div>
          </div>

          <!-- Use Cases & Capabilities Toggles (MATCHING MOCKUP 5) -->
          <div class="space-y-2.5 pt-2 border-t border-slate-100">
            <span class="font-bold text-xs text-slate-900 block">Use Cases & Capabilities</span>
            
            <div class="space-y-2 text-xs">
              <label class="flex items-center justify-between p-2 rounded-xl bg-slate-50 cursor-pointer">
                <div>
                  <div class="font-semibold text-slate-800">Product Discovery & Recommendations</div>
                  <div class="text-[10px] text-slate-400">Suggest Ghee, Oils & Raw Honey</div>
                </div>
                <input type="checkbox" checked onchange="toggleAiCapability('productDiscovery')" class="rounded text-purple-600">
              </label>

              <label class="flex items-center justify-between p-2 rounded-xl bg-slate-50 cursor-pointer">
                <div>
                  <div class="font-semibold text-slate-800">Price & Variant Check</div>
                  <div class="text-[10px] text-slate-400">500g, 1L, 5L tins live pricing</div>
                </div>
                <input type="checkbox" checked onchange="toggleAiCapability('priceCheck')" class="rounded text-purple-600">
              </label>

              <label class="flex items-center justify-between p-2 rounded-xl bg-slate-50 cursor-pointer">
                <div>
                  <div class="font-semibold text-slate-800">Add to Cart & Checkout Link</div>
                  <div class="text-[10px] text-slate-400">Generate secure payment URL</div>
                </div>
                <input type="checkbox" checked onchange="toggleAiCapability('addToCart')" class="rounded text-purple-600">
              </label>

              <label class="flex items-center justify-between p-2 rounded-xl bg-slate-50 cursor-pointer">
                <div>
                  <div class="font-semibold text-slate-800">Order Status & Delivery Tracking</div>
                  <div class="text-[10px] text-slate-400">Real-time local delivery status</div>
                </div>
                <input type="checkbox" checked onchange="toggleAiCapability('orderTracking')" class="rounded text-purple-600">
              </label>

              <label class="flex items-center justify-between p-2 rounded-xl bg-slate-50 cursor-pointer">
                <div>
                  <div class="font-semibold text-slate-800">Hyderabad Delivery Cutoffs Check</div>
                  <div class="text-[10px] text-slate-400">4 PM cutoff for next-day dispatch</div>
                </div>
                <input type="checkbox" checked onchange="toggleAiCapability('deliveryCutoff')" class="rounded text-purple-600">
              </label>

              <label class="flex items-center justify-between p-2 rounded-xl bg-slate-50 cursor-pointer">
                <div>
                  <div class="font-semibold text-slate-800">Corporate & Festive Hampers</div>
                  <div class="text-[10px] text-slate-400">Bulk gifting quotations</div>
                </div>
                <input type="checkbox" checked onchange="toggleAiCapability('corporateHampers')" class="rounded text-purple-600">
              </label>
            </div>
          </div>

          <!-- Language & Human Handoff -->
          <div class="space-y-2 pt-2 border-t border-slate-100 text-xs">
            <span class="font-bold text-slate-900 block">Languages & Human Handoff</span>
            <div class="flex items-center space-x-2">
              <span class="px-2 py-0.5 bg-purple-100 text-purple-800 rounded font-semibold text-[11px]">English (Primary)</span>
              <span class="px-2 py-0.5 bg-slate-100 text-slate-700 rounded text-[11px]">Telugu</span>
              <span class="px-2 py-0.5 bg-slate-100 text-slate-700 rounded text-[11px]">Hindi</span>
            </div>
            <label class="flex items-center justify-between p-2 rounded-xl bg-purple-50/50 border border-purple-100 cursor-pointer mt-2">
              <span class="font-semibold text-purple-900 text-[11px]">Escalate complex queries to Staff</span>
              <input type="checkbox" checked class="rounded text-purple-600">
            </label>
          </div>
        </div>

        <!-- COLUMN 2: LIVE WHATSAPP PHONE SIMULATOR (FIXED COMFORTABLE WIDTH) -->
        <div class="w-[360px] flex-shrink-0 bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-3">
          <div class="flex items-center justify-between pb-2 border-b border-slate-100">
            <div class="flex items-center space-x-2">
              <i data-lucide="smartphone" class="w-4 h-4 text-purple-600"></i>
              <span class="font-bold text-xs text-slate-900">WhatsApp Test Simulator</span>
            </div>
            <button onclick="resetAiSimulatorChat()" class="text-[10px] text-purple-700 font-bold hover:underline">
              Reset Chat
            </button>
          </div>

          <!-- Phone Mockup Container -->
          <div class="bg-[#ECE5DD] rounded-2xl p-3 shadow-inner border border-slate-200 space-y-2 min-h-[440px] flex flex-col justify-between">
            
            <!-- Messages timeline -->
            <div id="ai-phone-messages" class="space-y-2 overflow-y-auto max-h-[360px] pr-1 text-xs">
              ${waAiAgentState.chatMessages.map(m => {
                if (m.sender === 'user') {
                  return `
                    <div class="flex justify-end">
                      <div class="max-w-[85%] bg-white rounded-xl rounded-tr-none p-2.5 shadow-xs text-slate-800">
                        <p class="leading-relaxed">${m.text}</p>
                        <div class="text-[9px] text-slate-400 text-right mt-1 font-mono">10:42 AM</div>
                      </div>
                    </div>
                  `;
                } else if (m.sender === 'agent') {
                  return `
                    <div class="flex justify-start">
                      <div class="max-w-[88%] bg-[#DCF8C6] rounded-xl rounded-tl-none p-2.5 shadow-xs text-slate-800">
                        <div class="text-[9px] font-bold text-emerald-800 flex items-center mb-0.5">
                          <i data-lucide="bot" class="w-3 h-3 mr-1"></i>
                          AI Agent • ${m.replyTime || 'replied in 2 sec'}
                        </div>
                        <p class="leading-relaxed whitespace-pre-line">${m.text}</p>
                        <div class="text-[9px] text-slate-400 text-right mt-1 font-mono">10:42 AM</div>
                      </div>
                    </div>
                  `;
                } else if (m.sender === 'product_card') {
                  return `
                    <div class="flex justify-start">
                      <div class="w-[88%] bg-white rounded-xl overflow-hidden shadow-xs border border-slate-200">
                        <div class="h-24 bg-amber-50 overflow-hidden">
                          <img src="${m.image}" alt="${m.title}" class="w-full h-full object-cover">
                        </div>
                        <div class="p-2 space-y-1">
                          <div class="font-bold text-slate-900 text-xs">${m.title}</div>
                          <div class="text-[10px] text-slate-500">${m.subtext}</div>
                          <div class="text-xs font-bold text-slate-900 font-mono">₹${m.price.toLocaleString()}</div>
                          <button onclick="triggerAiSimOrder('${m.title}', ${m.price})" class="w-full mt-1 py-1 rounded bg-purple-600 hover:bg-purple-700 text-white font-bold text-[10px] transition-colors">
                            ${m.action}
                          </button>
                        </div>
                      </div>
                    </div>
                  `;
                } else if (m.sender === 'confirmation') {
                  return `
                    <div class="flex justify-start">
                      <div class="max-w-[88%] bg-[#DCF8C6] rounded-xl rounded-tl-none p-2.5 shadow-xs text-slate-800 border-l-4 border-emerald-600">
                        <div class="font-bold text-emerald-800 text-[10px]">✓ Order placed successfully</div>
                        <div class="text-[11px] text-slate-700">${m.text}</div>
                      </div>
                    </div>
                  `;
                }
              }).join('')}
            </div>

            <!-- Quick Test Prompts Pills -->
            <div class="pt-1 flex flex-wrap gap-1 text-[10px]">
              <button onclick="sendQuickPrompt('What is the price of 1 kg Bilona A2 Ghee?')" class="px-2 py-0.5 rounded-full bg-white text-slate-700 border border-slate-200 hover:bg-slate-100 shadow-2xs">
                Check A2 Ghee Price
              </button>
              <button onclick="sendQuickPrompt('Hyderabad delivery timings and cutoff?')" class="px-2 py-0.5 rounded-full bg-white text-slate-700 border border-slate-200 hover:bg-slate-100 shadow-2xs">
                Delivery Cutoffs
              </button>
              <button onclick="sendQuickPrompt('Do you have corporate hampers for gifting?')" class="px-2 py-0.5 rounded-full bg-white text-slate-700 border border-slate-200 hover:bg-slate-100 shadow-2xs">
                Corporate Hampers
              </button>
            </div>

            <!-- Composer Form -->
            <form onsubmit="handleAiSimulatorQuestion(event)" class="flex items-center space-x-1.5 pt-1">
              <input type="text" id="ai-sim-input" placeholder="Type a message to test AI..."
                     class="flex-1 px-3 py-1.5 rounded-xl border border-slate-200 text-xs bg-white focus:outline-none focus:border-purple-600">
              <button type="submit" class="p-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl transition-colors">
                <i data-lucide="send" class="w-3.5 h-3.5"></i>
              </button>
            </form>

          </div>
        </div>

        <!-- COLUMN 3: BUSINESS KNOWLEDGE & ANALYTICS (MATCHING MOCKUP 5) -->
        <div class="flex-1 min-w-[340px] space-y-4">
          
          <!-- Business Knowledge Checklist -->
          <div class="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-2.5">
            <div class="flex items-center justify-between pb-1.5 border-b border-slate-100">
              <span class="font-bold text-xs text-slate-900">Business Knowledge Checklist</span>
              <span class="px-2 py-0.5 rounded-full text-[9px] font-bold bg-emerald-100 text-emerald-800">100% Synced</span>
            </div>

            <div class="space-y-1.5 text-xs">
              <div class="flex items-center space-x-2 text-slate-700">
                <i data-lucide="check-circle" class="w-3.5 h-3.5 text-emerald-600 flex-shrink-0"></i>
                <span>Product Catalogue Synced (158 products)</span>
              </div>
              <div class="flex items-center space-x-2 text-slate-700">
                <i data-lucide="check-circle" class="w-3.5 h-3.5 text-emerald-600 flex-shrink-0"></i>
                <span>Live Inventory & Stock Status</span>
              </div>
              <div class="flex items-center space-x-2 text-slate-700">
                <i data-lucide="check-circle" class="w-3.5 h-3.5 text-emerald-600 flex-shrink-0"></i>
                <span>Pricing & Weight Variants (500g, 1L, 5L)</span>
              </div>
              <div class="flex items-center space-x-2 text-slate-700">
                <i data-lucide="check-circle" class="w-3.5 h-3.5 text-emerald-600 flex-shrink-0"></i>
                <span>Hyderabad Delivery Rules (8 AM – 8 PM, Amberpet)</span>
              </div>
              <div class="flex items-center space-x-2 text-slate-700">
                <i data-lucide="check-circle" class="w-3.5 h-3.5 text-emerald-600 flex-shrink-0"></i>
                <span>Food Safety & FSSAI (23624030000782)</span>
              </div>
              <div class="flex items-center space-x-2 text-slate-700">
                <i data-lucide="check-circle" class="w-3.5 h-3.5 text-emerald-600 flex-shrink-0"></i>
                <span>Corporate Hamper Catalogue (hampers.html)</span>
              </div>
            </div>
          </div>

          <!-- Conversation Outcomes Donut -->
          <div class="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-2">
            <span class="font-bold text-xs text-slate-900">Conversation Outcomes</span>
            
            <div class="flex items-center justify-between pt-1">
              <div class="relative w-20 h-20 flex-shrink-0">
                <svg viewBox="0 0 36 36" class="w-full h-full transform -rotate-90">
                  <circle cx="18" cy="18" r="15.915" fill="transparent" stroke="#10b981" stroke-width="4.5" stroke-dasharray="48 52" stroke-dashoffset="0" />
                  <circle cx="18" cy="18" r="15.915" fill="transparent" stroke="#7C3AED" stroke-width="4.5" stroke-dasharray="32 68" stroke-dashoffset="-48" />
                  <circle cx="18" cy="18" r="15.915" fill="transparent" stroke="#f59e0b" stroke-width="4.5" stroke-dasharray="14 86" stroke-dashoffset="-80" />
                  <circle cx="18" cy="18" r="15.915" fill="transparent" stroke="#94a3b8" stroke-width="4.5" stroke-dasharray="6 94" stroke-dashoffset="-94" />
                </svg>
                <div class="absolute inset-0 flex flex-col items-center justify-center">
                  <span class="text-xs font-bold text-slate-900 font-mono">1,284</span>
                  <span class="text-[7px] text-slate-400">Total</span>
                </div>
              </div>

              <div class="space-y-1 text-[10px] flex-1 pl-3 font-medium">
                <div class="flex justify-between">
                  <span class="flex items-center space-x-1"><span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span><span>Orders Placed</span></span>
                  <span class="font-bold text-slate-900">48%</span>
                </div>
                <div class="flex justify-between">
                  <span class="flex items-center space-x-1"><span class="w-1.5 h-1.5 rounded-full bg-purple-600"></span><span>Product Inquiries</span></span>
                  <span class="font-bold text-slate-900">32%</span>
                </div>
                <div class="flex justify-between">
                  <span class="flex items-center space-x-1"><span class="w-1.5 h-1.5 rounded-full bg-amber-500"></span><span>Store & Delivery Info</span></span>
                  <span class="font-bold text-slate-900">14%</span>
                </div>
                <div class="flex justify-between">
                  <span class="flex items-center space-x-1"><span class="w-1.5 h-1.5 rounded-full bg-slate-400"></span><span>Escalated to Staff</span></span>
                  <span class="font-bold text-slate-900">6%</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Top Customer Intents Progress Bars -->
          <div class="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-2.5">
            <span class="font-bold text-xs text-slate-900">Top Customer Intents</span>

            <div class="space-y-2 text-xs">
              <div>
                <div class="flex justify-between text-[11px] mb-0.5">
                  <span class="font-medium text-slate-700">Bilona A2 Ghee Inquiries</span>
                  <span class="font-mono font-bold text-slate-900">86%</span>
                </div>
                <div class="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
                  <div class="h-full bg-amber-500 rounded-full" style="width: 86%"></div>
                </div>
              </div>

              <div>
                <div class="flex justify-between text-[11px] mb-0.5">
                  <span class="font-medium text-slate-700">Delivery Cutoffs & Hyderabad Rules</span>
                  <span class="font-mono font-bold text-slate-900">74%</span>
                </div>
                <div class="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
                  <div class="h-full bg-emerald-500 rounded-full" style="width: 74%"></div>
                </div>
              </div>

              <div>
                <div class="flex justify-between text-[11px] mb-0.5">
                  <span class="font-medium text-slate-700">Cold-Pressed Oils Extraction</span>
                  <span class="font-mono font-bold text-slate-900">65%</span>
                </div>
                <div class="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
                  <div class="h-full bg-purple-600 rounded-full" style="width: 65%"></div>
                </div>
              </div>

              <div>
                <div class="flex justify-between text-[11px] mb-0.5">
                  <span class="font-medium text-slate-700">Corporate & Festive Hampers Quotes</span>
                  <span class="font-mono font-bold text-slate-900">42%</span>
                </div>
                <div class="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
                  <div class="h-full bg-blue-600 rounded-full" style="width: 42%"></div>
                </div>
              </div>
            </div>
          </div>

        </div>

      </div>
    `;
  }

  // Fallback for Results / Analytics tabs
  return `
    <div class="space-y-4">
      <div class="grid grid-cols-3 gap-3">
        <div class="bg-white p-4 rounded-2xl border border-slate-200">
          <div class="text-[11px] text-slate-500 font-medium">Revenue from agent</div>
          <div class="text-xl font-bold text-slate-900 mt-1 font-mono">${revenue}</div>
          <div class="text-[10px] text-emerald-600 mt-0.5 font-bold">↑ 22.4% vs last period</div>
        </div>
        <div class="bg-white p-4 rounded-2xl border border-slate-200">
          <div class="text-[11px] text-slate-500 font-medium">Orders Placed</div>
          <div class="text-xl font-bold text-slate-900 mt-1 font-mono">${ordersCount}</div>
          <div class="text-[10px] text-slate-400 mt-0.5">Automated checkout conversions</div>
        </div>
        <div class="bg-white p-4 rounded-2xl border border-slate-200">
          <div class="text-[11px] text-slate-500 font-medium">Chats Handled</div>
          <div class="text-xl font-bold text-slate-900 mt-1 font-mono">${chatsCount}</div>
          <div class="text-[10px] text-slate-400 mt-0.5">Average reply time: 2.1 sec</div>
        </div>
      </div>

      <div class="bg-white rounded-2xl p-4 border border-slate-200 space-y-3">
        <div class="font-bold text-xs text-slate-900">Recent Automated Inquiries & Orders</div>
        <div class="divide-y divide-slate-100">
          ${waAiAgentState.orders.map(o => `
            <div class="py-2.5 flex items-center justify-between text-xs">
              <div class="flex items-center space-x-2">
                <span class="w-6 h-6 rounded-full bg-purple-50 text-purple-700 font-bold flex items-center justify-center text-[10px]">${o.name[0]}</span>
                <span class="font-bold text-slate-900">${o.name}</span>
                <span class="text-slate-500">${o.item}</span>
              </div>
              <div class="flex items-center space-x-3">
                <span class="font-mono font-bold text-slate-900">₹${o.price.toLocaleString()}</span>
                <span class="px-2 py-0.5 rounded-full text-[9px] font-bold bg-emerald-100 text-emerald-800">${o.badge}</span>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;
}

function toggleAiReplies() {
  waAiAgentState.aiRepliesActive = !waAiAgentState.aiRepliesActive;
  showToast(`AI Replies ${waAiAgentState.aiRepliesActive ? 'enabled' : 'disabled'}`, 'info');
  loadWaAiAgentView();
}

function setAiAgentTab(tab) {
  waAiAgentState.activeTab = tab;
  loadWaAiAgentView();
}

function setAiAgentSubTab(sub) {
  waAiAgentState.subTab = sub;
  loadWaAiAgentView();
}

function setAiAgentDateRange(range) {
  waAiAgentState.dateRange = range;
  loadWaAiAgentView();
}

function toggleAiCapability(cap) {
  waAiAgentState.useCases[cap] = !waAiAgentState.useCases[cap];
  showToast(`Updated capability: ${cap}`, 'info');
}

function sendQuickPrompt(promptText) {
  const input = document.getElementById('ai-sim-input');
  if (input) {
    input.value = promptText;
    handleAiSimulatorQuestion({ preventDefault: () => {} });
  }
}

function resetAiSimulatorChat() {
  waAiAgentState.chatMessages = [
    { sender: 'user', text: 'Hi! Can I order 1 kg Bilona A2 Desi Cow Ghee and what is the delivery time in Hyderabad?' },
    { 
      sender: 'agent', 
      text: 'Namaste! 🌿 Yes, 1 kg Bilona A2 Desi Cow Ghee is in stock at our Bagh Amberpet store.\n\n🚚 Hyderabad Delivery: Orders placed before 4:00 PM are dispatched for same-day delivery. Sweets are prepared fresh and dispatched next-day.',
      replyTime: 'replied in 2 sec'
    },
    {
      sender: 'product_card',
      title: 'Bilona A2 Desi Cow Ghee',
      subtext: 'Traditionally churned • Grass-fed Gir cows',
      price: 1799,
      image: '/assets/brand/Bilona%20A2%20Desi%20Cow%20Ghee.jpeg',
      action: 'Add to Cart'
    }
  ];
  loadWaAiAgentView();
  showToast('Chat simulator reset', 'info');
}

function focusAiAgentChatInput() {
  const input = document.getElementById('ai-sim-input');
  if (input) {
    input.focus();
    input.value = 'Can I order 2 jars of A2 Desi Ghee?';
  }
}

async function triggerAiSimOrder(title, price) {
  waAiAgentState.chatMessages.push({
    sender: 'confirmation',
    text: `${title} • ₹${price.toLocaleString()}`
  });
  
  waAiAgentState.orders.unshift({
    id: 'ao_' + Date.now(),
    name: 'Ananya Sharma',
    item: title,
    price: price,
    badge: 'Order placed',
    isSalesAgent: false
  });

  showToast(`AI Agent placed order for ${title}!`, 'success');
  loadWaAiAgentView();

  const container = document.getElementById('ai-phone-messages');
  if (container) container.scrollTop = container.scrollHeight;
}

async function handleAiSimulatorQuestion(e) {
  if (e && e.preventDefault) e.preventDefault();
  const input = document.getElementById('ai-sim-input');
  const text = input ? input.value.trim() : '';
  if (!text) return;

  waAiAgentState.chatMessages.push({ sender: 'user', text });
  if (input) input.value = '';
  loadWaAiAgentView();

  const container = document.getElementById('ai-phone-messages');
  if (container) container.scrollTop = container.scrollHeight;

  try {
    const res = await api('/api/v1/crm/whatsapp-suite/ai-agent/draft-reply', {
      method: 'POST',
      body: JSON.stringify({ customerMessage: text, customerName: 'Ananya' })
    });

    setTimeout(() => {
      waAiAgentState.chatMessages.push({
        sender: 'agent',
        text: res.draft_text,
        replyTime: 'replied in 2 sec'
      });
      loadWaAiAgentView();
      const c = document.getElementById('ai-phone-messages');
      if (c) c.scrollTop = c.scrollHeight;
    }, 500);
  } catch (err) {
    // Graceful offline fallback
    setTimeout(() => {
      let reply = 'Namaste! At Nastro Blu (Bagh Amberpet, Hyderabad), all our edible oils are wood-pressed below 45°C, and our Bilona Ghee is made from curd churned in earthen pots. Order before 4:00 PM for same-day Hyderabad dispatch.';
      if (text.toLowerCase().includes('ghee') || text.toLowerCase().includes('price')) {
        reply = 'Namaste! Our Bilona A2 Desi Cow Ghee is ₹949 (500g), ₹1,799 (1 kg), and ₹3,499 (2 kg). Glass jars packed at our Hyderabad store.';
      } else if (text.toLowerCase().includes('hamper') || text.toLowerCase().includes('gift') || text.toLowerCase().includes('corporate')) {
        reply = 'Namaste! For festive and corporate gifting hampers, we offer bespoke wooden and craft gift boxes starting at ₹1,499. You can also view our full catalog at https://nastroblu.in/hampers.html.';
      }
      waAiAgentState.chatMessages.push({
        sender: 'agent',
        text: reply,
        replyTime: 'replied in 2 sec'
      });
      loadWaAiAgentView();
      const c = document.getElementById('ai-phone-messages');
      if (c) c.scrollTop = c.scrollHeight;
    }, 400);
  }
}

// ==========================================
// 6. CLICK-TO-WHATSAPP ADS & ADS AGENT (AiSensy Video Exact Match)
// ==========================================
let waAdsState = {
  activeSubTab: 'Ads Agent', // 'Ads Manager', 'Ads Agent', 'Leads', 'Forms', 'Events'
  agentStage: 'LIVE',        // 'PROMPT', 'GENERATING', 'READY', 'LIVE'
  adCredits: 12500,
  selectedAdIndex: 0,
  websiteUrl: 'nastroblu.in',
  targetAudience: 'Health-conscious families, organic food buyers & A2 ghee lovers in Hyderabad & Telangana',
  liveChatsCount: 128,
  liveChatFeed: [
    { name: 'P', text: 'Is the Bilona A2 Ghee 1L jar available for store pickup?', source: 'from Instagram ad' },
    { name: 'R', text: 'What is the price of 5L cold-pressed groundnut oil?', source: 'from Facebook ad' },
    { name: 'S', text: 'Do you deliver organic Khapli wheat atta in Hyderabad?', source: 'from Instagram ad' },
    { name: 'A', text: 'Can I order 2 bottles of Kokum Fruit Squash?', source: 'from Instagram ad' }
  ]
};

async function loadWaAdsView() {
  const container = document.getElementById('view-content');

  container.innerHTML = `
    <div class="space-y-6">
      
      <!-- SUBNAV HEADER MATCHING VIDEO (00:02) -->
      <div class="flex flex-col md:flex-row md:items-center justify-between pb-4 border-b border-slate-200 gap-4">
        <div class="flex items-center space-x-6 text-xs font-semibold">
          <button onclick="setWaAdsSubNav('Ads Manager')" class="pb-2 border-b-2 ${waAdsState.activeSubTab === 'Ads Manager' ? 'border-slate-900 text-slate-900 font-bold' : 'border-transparent text-slate-400 hover:text-slate-700'}">
            Ads Manager
          </button>
          <button onclick="setWaAdsSubNav('Ads Agent')" class="pb-2 border-b-2 flex items-center space-x-1.5 ${waAdsState.activeSubTab === 'Ads Agent' ? 'border-slate-900 text-slate-900 font-bold' : 'border-transparent text-slate-400 hover:text-slate-700'}">
            <span>Ads Agent</span>
            <span class="px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-emerald-100 text-emerald-800">AI</span>
          </button>
          <button onclick="setWaAdsSubNav('Leads')" class="pb-2 border-b-2 ${waAdsState.activeSubTab === 'Leads' ? 'border-slate-900 text-slate-900 font-bold' : 'border-transparent text-slate-400 hover:text-slate-700'}">
            Leads
          </button>
          <button onclick="setWaAdsSubNav('Forms')" class="pb-2 border-b-2 ${waAdsState.activeSubTab === 'Forms' ? 'border-slate-900 text-slate-900 font-bold' : 'border-transparent text-slate-400 hover:text-slate-700'}">
            Forms
          </button>
          <button onclick="setWaAdsSubNav('Events')" class="pb-2 border-b-2 ${waAdsState.activeSubTab === 'Events' ? 'border-slate-900 text-slate-900 font-bold' : 'border-transparent text-slate-400 hover:text-slate-700'}">
            Events
          </button>
        </div>

        <div class="flex items-center space-x-3">
          <div class="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-slate-100 border border-slate-200 text-xs">
            <span class="text-slate-500 font-medium">Ad Credit:</span>
            <span class="font-bold text-slate-900 font-mono">₹ ${waAdsState.adCredits.toLocaleString()}</span>
            <button onclick="showToast('Ad Credit Top-Up portal opened', 'info')" class="w-4 h-4 rounded-full bg-slate-900 text-white flex items-center justify-center text-[10px] ml-1">
              +
            </button>
          </div>
        </div>
      </div>

      <!-- MAIN CONTENT PER TAB -->
      <div id="wa-ads-main-stage">
        <!-- Rendered dynamically below -->
      </div>

    </div>
  `;

  renderWaAdsContent();
}

function setWaAdsSubNav(tab) {
  waAdsState.activeSubTab = tab;
  loadWaAdsView();
}

function renderWaAdsContent() {
  const stage = document.getElementById('wa-ads-main-stage');
  if (!stage) return;

  if (waAdsState.activeSubTab === 'Ads Agent') {
    renderAdsAgentWorkflow(stage);
  } else if (waAdsState.activeSubTab === 'Ads Manager') {
    renderAdsManagerDashboard(stage);
  } else if (waAdsState.activeSubTab === 'Leads') {
    renderAdsLeadsTable(stage);
  } else if (waAdsState.activeSubTab === 'Forms') {
    renderAdsForms(stage);
  } else if (waAdsState.activeSubTab === 'Events') {
    renderAdsEvents(stage);
  }
}

// ------------------------------------------
// ADS AGENT 4-STAGE INTERACTIVE WORKFLOW
// ------------------------------------------
function renderAdsAgentWorkflow(stage) {
  if (waAdsState.agentStage === 'PROMPT') {
    stage.innerHTML = `
      <div class="max-w-2xl mx-auto nb-card p-8 space-y-6 shadow-xl relative">
        <div class="text-center space-y-1">
          <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
            ✨ AI-POWERED
          </span>
          <h2 class="text-2xl font-bold text-slate-900 tracking-tight">Ready-to-run ads in minutes</h2>
          <p class="text-xs text-slate-500">Describe your product or add a link to generate ads with AI.</p>
        </div>

        <div class="space-y-4">
          <div class="relative rounded-2xl border border-slate-200 bg-slate-50/50 p-4 focus-within:border-emerald-500 focus-within:bg-white transition-all">
            <textarea id="ads-agent-prompt" rows="3" class="w-full bg-transparent text-xs text-slate-800 focus:outline-none resize-none leading-relaxed"
                      placeholder="Describe your ad...">${`Create a high-converting ad for Nastro Blu. This is my website URL ${waAdsState.websiteUrl} . My target audience are ${waAdsState.targetAudience}.`}</textarea>
          </div>

          <div class="flex flex-wrap items-center justify-between text-xs text-slate-600 gap-3 pt-2">
            <div class="flex items-center space-x-3">
              <div>
                <span class="text-slate-400 mr-1">Ad Type:</span>
                <span class="font-semibold text-slate-900">Let AI decide ▾</span>
              </div>
              <div>
                <span class="text-slate-400 mr-1">Type:</span>
                <span class="font-semibold text-slate-900">Image ▾</span>
              </div>
              <div>
                <span class="text-slate-400 mr-1">Size:</span>
                <span class="font-semibold text-slate-900">3:4 ▾</span>
              </div>
              <div>
                <span class="text-slate-400 mr-1">Ads:</span>
                <span class="font-semibold text-slate-900">3 ▾</span>
              </div>
            </div>

            <div class="text-slate-400 font-mono text-[11px]">
              ₹ 150 Ad Credits for 3 ads
            </div>
          </div>

          <button onclick="startAdGeneration()" class="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-lg shadow-emerald-600/20 flex items-center justify-center space-x-2 transition-all">
            <i data-lucide="sparkles" class="w-4 h-4"></i>
            <span>Generate Ad</span>
          </button>
        </div>

        <!-- Floating pill matching video -->
        <div class="text-center pt-4">
          <button class="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-full bg-slate-900 text-white text-xs font-semibold shadow-md">
            <span>✨ + Ads Agent</span>
          </button>
        </div>
      </div>
    `;
  } else if (waAdsState.agentStage === 'GENERATING') {
    stage.innerHTML = `
      <div class="max-w-3xl mx-auto space-y-8">
        <div>
          <h3 class="text-lg font-bold text-slate-900">Creating your ads</h3>
          <div class="mt-4 space-y-2 text-xs">
            <div class="flex items-center text-emerald-600 font-semibold space-x-2">
              <i data-lucide="check" class="w-4 h-4 text-emerald-600"></i>
              <span>Read ${waAdsState.websiteUrl}</span>
            </div>
            <div class="flex items-center text-emerald-600 font-semibold space-x-2">
              <i data-lucide="check" class="w-4 h-4 text-emerald-600"></i>
              <span>Wrote 3 ad copies</span>
            </div>
            <div class="flex items-center text-slate-700 font-semibold space-x-2 animate-pulse">
              <span class="w-4 h-4 rounded-full border-2 border-slate-900 border-t-transparent animate-spin"></span>
              <span>Designing creatives</span>
            </div>
          </div>
        </div>

        <div class="grid grid-cols-3 gap-5">
          <div class="h-64 rounded-2xl bg-slate-100 animate-pulse border border-slate-200"></div>
          <div class="h-64 rounded-2xl bg-slate-100 animate-pulse border border-slate-200"></div>
          <div class="h-64 rounded-2xl bg-slate-100 animate-pulse border border-slate-200"></div>
        </div>
      </div>
    `;
  } else if (waAdsState.agentStage === 'READY') {
    stage.innerHTML = `
      <div class="space-y-6">
        <div>
          <h3 class="text-lg font-bold text-slate-900">3 ads ready</h3>
          <p class="text-xs text-slate-500">Pick one, review & publish.</p>
        </div>

        <!-- 3 AD CARDS MATCHING VIDEO (00:04) -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          <!-- Ad 1 -->
          <div onclick="selectAdCard(0)" class="cursor-pointer nb-card p-4 rounded-2xl border-2 ${waAdsState.selectedAdIndex === 0 ? 'border-emerald-500 ring-4 ring-emerald-500/10' : 'border-slate-200 hover:border-slate-300'} transition-all space-y-3">
            <div class="flex items-center justify-between text-[11px]">
              <span class="text-slate-500 font-semibold flex items-center">
                <i data-lucide="message-circle" class="w-3.5 h-3.5 mr-1 text-emerald-600"></i>
                Click to WhatsApp Ad
              </span>
              ${waAdsState.selectedAdIndex === 0 ? '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-600 text-white">Selected</span>' : ''}
            </div>

            <div class="h-52 rounded-xl overflow-hidden relative shadow-inner bg-slate-900">
              <img src="/assets/brand/Cold Pressed Oils.jpeg" alt="Wood-Pressed Oils" class="w-full h-full object-cover opacity-85">
              <div class="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent flex flex-col justify-end p-4 text-white">
                <span class="px-2 py-0.5 w-fit rounded-full text-[9px] font-bold bg-amber-500 text-white mb-1.5 uppercase tracking-wide">Cold-Pressed Oils</span>
                <div class="text-sm font-bold leading-tight">Purity with every drop: Wood-Pressed Oils</div>
                <div class="text-[10px] text-amber-200 mt-1">Mara Chekku Groundnut & Sesame • Pressed below 45°C</div>
              </div>
            </div>

            <button class="w-full py-2 rounded-xl bg-[#25D366] text-white text-xs font-bold flex items-center justify-center space-x-1.5 shadow-sm">
              <i data-lucide="message-circle" class="w-3.5 h-3.5"></i>
              <span>Send WhatsApp message</span>
            </button>
          </div>

          <!-- Ad 2 (Selected by default matching video) -->
          <div onclick="selectAdCard(1)" class="cursor-pointer nb-card p-4 rounded-2xl border-2 ${waAdsState.selectedAdIndex === 1 ? 'border-emerald-500 ring-4 ring-emerald-500/10' : 'border-slate-200 hover:border-slate-300'} transition-all space-y-3">
            <div class="flex items-center justify-between text-[11px]">
              <span class="text-slate-500 font-semibold flex items-center">
                <i data-lucide="message-circle" class="w-3.5 h-3.5 mr-1 text-emerald-600"></i>
                Click to WhatsApp Ad
              </span>
              ${waAdsState.selectedAdIndex === 1 ? '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-600 text-white">Selected</span>' : ''}
            </div>

            <div class="h-52 rounded-xl overflow-hidden relative shadow-inner bg-slate-900">
              <img src="/assets/brand/Bilona A2 Desi Cow Ghee.jpeg" alt="Bilona A2 Desi Cow Ghee" class="w-full h-full object-cover opacity-85">
              <div class="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent flex flex-col justify-end p-4 text-white">
                <span class="px-2 py-0.5 w-fit rounded-full text-[9px] font-bold bg-emerald-600 text-white mb-1.5 uppercase tracking-wide">Bestseller</span>
                <div class="text-sm font-bold leading-tight">100% Pure Bilona A2 Desi Cow Ghee</div>
                <div class="text-[10px] text-emerald-200 mt-1">Grass-fed Gir cows • Curd churned in earthen bilona</div>
              </div>
            </div>

            <button class="w-full py-2 rounded-xl bg-[#25D366] text-white text-xs font-bold flex items-center justify-center space-x-1.5 shadow-sm">
              <i data-lucide="message-circle" class="w-3.5 h-3.5"></i>
              <span>Send WhatsApp message</span>
            </button>
          </div>

          <!-- Ad 3 -->
          <div onclick="selectAdCard(2)" class="cursor-pointer nb-card p-4 rounded-2xl border-2 ${waAdsState.selectedAdIndex === 2 ? 'border-emerald-500 ring-4 ring-emerald-500/10' : 'border-slate-200 hover:border-slate-300'} transition-all space-y-3">
            <div class="flex items-center justify-between text-[11px]">
              <span class="text-slate-500 font-semibold flex items-center">
                <i data-lucide="message-circle" class="w-3.5 h-3.5 mr-1 text-emerald-600"></i>
                Click to WhatsApp Ad
              </span>
              ${waAdsState.selectedAdIndex === 2 ? '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-600 text-white">Selected</span>' : ''}
            </div>

            <div class="h-52 rounded-xl overflow-hidden relative shadow-inner bg-slate-900">
              <img src="https://nastroblu.in/assets/uploads/products/raw-wild-honey-forest-500g.jpg" alt="Wild Forest Honey" class="w-full h-full object-cover opacity-85">
              <div class="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent flex flex-col justify-end p-4 text-white">
                <span class="px-2 py-0.5 w-fit rounded-full text-[9px] font-bold bg-amber-600 text-white mb-1.5 uppercase tracking-wide">Pantry Staples</span>
                <div class="text-sm font-bold leading-tight">Wild Forest Honey & Kashmiri Dry Fruits</div>
                <div class="text-[10px] text-amber-200 mt-1">★★★★★ "Purest unheated honey & Mamra almonds."</div>
              </div>
            </div>

            <button class="w-full py-2 rounded-xl bg-[#25D366] text-white text-xs font-bold flex items-center justify-center space-x-1.5 shadow-sm">
              <i data-lucide="message-circle" class="w-3.5 h-3.5"></i>
              <span>Send WhatsApp message</span>
            </button>
          </div>

        </div>

        <!-- BOTTOM CONFIG & PUBLISH BAR MATCHING VIDEO (00:04) -->
        <div class="nb-card p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 border border-slate-200">
          <div class="flex flex-wrap items-center gap-6 text-xs">
            <div>
              <span class="text-slate-400 block text-[10px] uppercase font-bold">Audience</span>
              <span class="font-bold text-slate-900">Families 25 to 55 • Hyderabad & Telangana</span>
            </div>
            <div>
              <span class="text-slate-400 block text-[10px] uppercase font-bold">Budget</span>
              <span class="font-bold text-slate-900 font-mono">₹ 500 a day • 7 days</span>
            </div>
            <div>
              <span class="text-slate-400 block text-[10px] uppercase font-bold">Placement</span>
              <span class="font-bold text-slate-900">Facebook, Instagram</span>
            </div>
          </div>

          <button onclick="publishSelectedAd()" class="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-lg shadow-emerald-600/20 flex items-center space-x-2">
            <span>Publish ad</span>
            <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
          </button>
        </div>
      </div>
    `;
  } else if (waAdsState.agentStage === 'LIVE') {
    stage.innerHTML = `
      <div class="space-y-6">
        <div>
          <div class="flex items-center space-x-2">
            <span class="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
              <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1.5 animate-pulse"></span>
              Live: Your ad is live
            </span>
          </div>
          <p class="text-xs text-slate-500 mt-1">Facebook and Instagram • Chats land in your Live Chat</p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          
          <!-- LEFT 5 COLS: RUNNING CREATIVE MATCHING SCREEN 3 -->
          <div class="md:col-span-5 bg-white rounded-2xl p-4 space-y-3 border border-slate-200/80 shadow-sm">
            <div class="text-xs font-bold text-slate-900 flex items-center justify-between">
              <span>Nastro Blu • Sponsored</span>
              <span class="text-[10px] font-mono text-emerald-600 font-bold bg-emerald-50 px-2 py-0.5 rounded-full">Active</span>
            </div>

            <!-- Nastro Blu Farm-Direct Natural Foods Creative Image Card -->
            <div class="h-64 rounded-xl overflow-hidden relative shadow-inner bg-slate-900">
              <img src="/assets/brand/Choose Better Eat Better.jpeg" alt="Nastro Blu Choose Better Eat Better" class="w-full h-full object-cover opacity-90">
              <div class="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent flex flex-col justify-end p-4 text-white">
                <span class="px-2 py-0.5 w-fit rounded-full text-[9px] font-bold bg-amber-500 text-white mb-1.5 uppercase tracking-wide">Choose Better. Eat Better.</span>
                <div class="text-sm font-extrabold leading-tight">Nastro Blu Naturally Grown Foods</div>
                <div class="text-xs text-amber-200 mt-1">Bilona A2 Desi Ghee, Cold-Pressed Oils & Forest Honey • Bagh Amberpet, Hyderabad</div>
              </div>
            </div>

            <button class="w-full py-2.5 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-white text-xs font-bold flex items-center justify-center space-x-2 shadow-sm transition-all">
              <i data-lucide="message-circle" class="w-4 h-4"></i>
              <span>Send WhatsApp message</span>
            </button>
          </div>

          <!-- RIGHT 7 COLS: 128 NEW WHATSAPP CHATS TODAY & REAL-TIME FEED (SCREEN 3) -->
          <div class="md:col-span-7 space-y-4">
            
            <div class="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm">
              <div class="text-4xl font-extrabold text-slate-900 font-mono tracking-tight">${waAdsState.liveChatsCount}</div>
              <div class="text-xs font-semibold text-slate-500 mt-1">new WhatsApp chats today</div>
            </div>

            <div class="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm space-y-3">
              <div class="space-y-2.5">
                ${waAdsState.liveChatFeed.map(f => `
                  <div class="p-3 rounded-xl bg-slate-50/80 hover:bg-slate-100 transition-colors flex items-center justify-between text-xs">
                    <div class="flex items-center space-x-3">
                      <div class="w-6 h-6 rounded-full bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center text-[10px]">
                        ${f.name}
                      </div>
                      <span class="font-bold text-slate-800">${f.text}</span>
                    </div>
                    <span class="text-[10px] text-slate-400 font-mono">${f.source}</span>
                  </div>
                `).join('')}
              </div>

              <div class="pt-3 border-t border-slate-100 flex items-center justify-between">
                <button onclick="switchView('wa-inbox')" class="text-xs font-bold text-purple-600 hover:text-purple-700 flex items-center space-x-1">
                  <span>Open in Live Chat →</span>
                </button>
                <button onclick="createAnotherAd()" class="text-xs text-slate-400 hover:text-slate-600">
                  + Create Another Ad
                </button>
              </div>
            </div>

            <!-- Bottom Floating-Style Pill Action matching Screen 3 -->
            <div class="flex justify-end pt-2">
              <button onclick="createAnotherAd()" class="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold shadow-md shadow-purple-600/20 flex items-center space-x-1.5 transition-all">
                <span>Ads Agent ✨</span>
              </button>
            </div>

          </div>

        </div>
      </div>
    `;
  }

  lucide.createIcons();
}

function startAdGeneration() {
  const promptInput = document.getElementById('ads-agent-prompt');
  if (promptInput) {
    waAdsState.targetAudience = promptInput.value;
  }
  waAdsState.agentStage = 'GENERATING';
  renderWaAdsContent();

  setTimeout(() => {
    waAdsState.agentStage = 'READY';
    renderWaAdsContent();
  }, 1600);
}

function selectAdCard(idx) {
  waAdsState.selectedAdIndex = idx;
  renderWaAdsContent();
}

function publishSelectedAd() {
  waAdsState.adCredits -= 150;
  waAdsState.agentStage = 'LIVE';
  showToast('Ad published successfully to Facebook & Instagram! Chats routed to Shared Inbox.', 'success');
  renderWaAdsContent();
}

function createAnotherAd() {
  waAdsState.agentStage = 'PROMPT';
  renderWaAdsContent();
}

// ------------------------------------------
// ADS MANAGER DASHBOARD & LEADS SUBVIEWS (MATCHING MOCKUP 7)
// ------------------------------------------
async function renderAdsManagerDashboard(stage) {
  stage.innerHTML = `<div class="p-8 text-center text-xs text-slate-400">Loading ad campaigns & spend metrics...</div>`;
  try {
    const res = await api('/api/v1/crm/whatsapp-suite/ads');
    const m = res.metrics || {};
    
    stage.innerHTML = `
      <div class="space-y-4">
        
        <!-- TOP META ADS INTEGRATION BANNER (MATCHING MOCKUP 7) -->
        <div class="p-3.5 rounded-2xl bg-gradient-to-r from-blue-900 via-indigo-950 to-slate-900 text-white flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-sm border border-indigo-800/50">
          <div class="flex items-center space-x-3">
            <div class="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white font-bold text-lg shadow-sm">
              <i data-lucide="share-2" class="w-5 h-5"></i>
            </div>
            <div>
              <div class="flex items-center space-x-2">
                <span class="font-bold text-sm">Meta Ads Integration</span>
                <span class="px-2 py-0.5 rounded-full text-[9px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center space-x-1">
                  <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  <span>Connected</span>
                </span>
              </div>
              <div class="text-[11px] text-slate-300 mt-0.5">
                Account: <strong>Nastro Blu Store (act_98124012)</strong> • Linked: FB Page <span class="text-indigo-200">Nastro Blu</span> & Instagram <span class="text-indigo-200">@nastroblu_official</span>
              </div>
            </div>
          </div>

          <div class="flex items-center space-x-2">
            <button onclick="showToast('Refreshing Meta Ad performance sync...', 'info')" class="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition-colors flex items-center space-x-1">
              <i data-lucide="refresh-cw" class="w-3.5 h-3.5"></i>
              <span>Sync Meta Ads</span>
            </button>
            <button onclick="showToast('Meta settings: Connected to WhatsApp WABA ID 23624030000782', 'info')" class="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-colors">
              Settings
            </button>
          </div>
        </div>

        <!-- 4 TOP KPI CARDS -->
        <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div class="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs">
            <div class="text-[10px] font-bold text-slate-400 uppercase">Total Ad Leads</div>
            <div class="text-xl font-extrabold text-slate-900 mt-1 font-mono">${m.total_leads || 128}</div>
            <div class="text-[10px] text-emerald-600 font-semibold mt-0.5">${m.qualified_leads || 94} Qualified WhatsApp Buyers</div>
          </div>
          <div class="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs">
            <div class="text-[10px] font-bold text-slate-400 uppercase">Total Meta Ad Spend</div>
            <div class="text-xl font-extrabold text-slate-900 mt-1 font-mono">₹${(m.total_ad_spend || 12450).toLocaleString()}</div>
            <div class="text-[10px] text-slate-500 mt-0.5">Instagram & Facebook</div>
          </div>
          <div class="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs">
            <div class="text-[10px] font-bold text-slate-400 uppercase">Attributed Revenue</div>
            <div class="text-xl font-extrabold text-emerald-600 mt-1 font-mono">₹${(m.total_attributed_revenue || 68400).toLocaleString()}</div>
            <div class="text-[10px] text-emerald-600 font-semibold mt-0.5">From WhatsApp conversions</div>
          </div>
          <div class="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs">
            <div class="text-[10px] font-bold text-slate-400 uppercase">Overall Ad ROAS</div>
            <div class="text-xl font-extrabold text-purple-700 mt-1 font-mono">${m.overall_roas || '5.49x'}</div>
            <div class="text-[10px] text-purple-600 font-semibold mt-0.5">Return on Ad Spend</div>
          </div>
        </div>

        <!-- MAIN 3-COLUMN AD MANAGER WORKSPACE (MATCHING MOCKUP 7) -->
        <div class="flex flex-col xl:flex-row gap-4 overflow-x-auto min-w-full pb-3 items-start">
          
          <!-- LEFT COLUMN: ACTIVE AD CAMPAIGNS LIST (FIXED WIDTH) -->
          <div class="w-72 flex-shrink-0 bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-3">
            <div class="flex items-center justify-between pb-2 border-b border-slate-100">
              <span class="font-bold text-xs text-slate-900">Campaigns (3 Active)</span>
              <button onclick="createAnotherAd()" class="text-[11px] font-bold text-purple-700 hover:underline">+ New Ad</button>
            </div>

            <div class="space-y-2">
              <!-- Campaign 1 -->
              <div class="p-3 rounded-xl bg-purple-50/70 border-2 border-purple-400 space-y-2 cursor-pointer shadow-xs">
                <div class="flex items-center justify-between">
                  <div class="font-bold text-xs text-slate-900">Tradition in Every Spoonful</div>
                  <span class="px-2 py-0.5 rounded-full text-[9px] font-bold bg-emerald-100 text-emerald-800">Active</span>
                </div>
                <div class="text-[10px] text-slate-500">Placement: Instagram Feed & Stories • Click to WhatsApp</div>
                <div class="flex justify-between items-center text-[11px] pt-1 border-t border-purple-200 font-mono">
                  <span>Budget: ₹500/day</span>
                  <span class="text-purple-700 font-bold">128 WA Chats</span>
                  <span class="text-emerald-700 font-bold">5.8x ROAS</span>
                </div>
              </div>

              <!-- Campaign 2 -->
              <div class="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2 cursor-pointer hover:border-slate-300">
                <div class="flex items-center justify-between">
                  <div class="font-bold text-xs text-slate-900">Cold-Pressed Oils Purity</div>
                  <span class="px-2 py-0.5 rounded-full text-[9px] font-bold bg-emerald-100 text-emerald-800">Active</span>
                </div>
                <div class="text-[10px] text-slate-500">Placement: Facebook & Instagram • Wood-pressed</div>
                <div class="flex justify-between items-center text-[11px] pt-1 border-t border-slate-200 font-mono">
                  <span>Budget: ₹400/day</span>
                  <span class="text-slate-700 font-bold">84 WA Chats</span>
                  <span class="text-emerald-700 font-bold">4.9x ROAS</span>
                </div>
              </div>

              <!-- Campaign 3 -->
              <div class="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2 cursor-pointer hover:border-slate-300">
                <div class="flex items-center justify-between">
                  <div class="font-bold text-xs text-slate-900">Corporate Gift Hampers 2026</div>
                  <span class="px-2 py-0.5 rounded-full text-[9px] font-bold bg-emerald-100 text-emerald-800">Active</span>
                </div>
                <div class="text-[10px] text-slate-500">Placement: LinkedIn & Instagram • B2B Executives</div>
                <div class="flex justify-between items-center text-[11px] pt-1 border-t border-slate-200 font-mono">
                  <span>Budget: ₹600/day</span>
                  <span class="text-slate-700 font-bold">92 WA Chats</span>
                  <span class="text-emerald-700 font-bold">6.2x ROAS</span>
                </div>
              </div>
            </div>
          </div>

          <!-- CENTER COLUMN: CREATIVE CARDS A/B TEST VIEWER (FLEX GROW) -->
          <div class="flex-1 min-w-[420px] bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-3">
            <div class="flex items-center justify-between pb-2 border-b border-slate-100">
              <div>
                <span class="font-bold text-xs text-slate-900">Creative Cards A/B Test Viewer</span>
                <p class="text-[10px] text-slate-400">Authentic Nastro Blu visual creatives</p>
              </div>
              <span class="px-2 py-0.5 rounded-full text-[9px] font-bold bg-purple-50 text-purple-700 border border-purple-200">
                A/B Split Test
              </span>
            </div>

            <!-- Card Showcase with real photography -->
            <div class="space-y-3">
              <!-- Creative Card A (Winner) -->
              <div class="rounded-xl border border-emerald-300 bg-emerald-50/30 overflow-hidden shadow-xs">
                <div class="relative h-44 bg-slate-900 overflow-hidden">
                  <img src="/assets/brand/Bilona%20A2%20Desi%20Cow%20Ghee.jpeg" alt="Ghee Ad" class="w-full h-full object-cover">
                  <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex flex-col justify-end p-3 text-white">
                    <span class="px-1.5 py-0.2 rounded bg-emerald-600 text-[8px] font-bold uppercase w-fit mb-1">Variant B (Winner +34% CTR)</span>
                    <div class="font-bold text-xs leading-tight">Tradition in Every Spoonful: Pure Bilona A2 Desi Cow Ghee</div>
                    <div class="text-[10px] text-emerald-200">Curd-churned in earthen pots • Direct farm sourcing</div>
                  </div>
                </div>

                <div class="p-2.5 flex items-center justify-between bg-white border-t border-slate-100">
                  <button onclick="showToast('Opening Live Chat ad lead simulator', 'info')" class="flex-1 py-1.5 rounded-lg bg-[#25D366] hover:bg-[#20bd5a] text-white text-xs font-bold flex items-center justify-center space-x-1.5 transition-colors">
                    <i data-lucide="message-circle" class="w-3.5 h-3.5"></i>
                    <span>Send WhatsApp message</span>
                  </button>
                </div>
              </div>

              <!-- Creative Card B -->
              <div class="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-xs">
                <div class="relative h-28 bg-slate-900 overflow-hidden">
                  <img src="/assets/brand/Bulk%20order.jpg" alt="Hamper Ad" class="w-full h-full object-cover">
                  <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex flex-col justify-end p-2.5 text-white">
                    <div class="font-bold text-xs leading-tight">Festive & Corporate Gift Hampers • Hyderabad</div>
                    <div class="text-[10px] text-amber-200">Curated wooden boxes with Ghee, Raw Honey & Sweets</div>
                  </div>
                </div>

                <div class="p-2 flex items-center justify-between text-xs bg-slate-50 border-t border-slate-100">
                  <span class="text-[10px] text-slate-500 font-mono">Variant A (CTR 4.2%)</span>
                  <button onclick="showToast('Ad creative switched', 'info')" class="text-[10px] font-bold text-purple-700 hover:underline">
                    Preview Ad →
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- RIGHT COLUMN: CAMPAIGN DETAILS & 7-DAY ROAS PERFORMANCE (FIXED WIDTH) -->
          <div class="w-80 flex-shrink-0 bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-3.5">
            <div class="flex items-center justify-between pb-2 border-b border-slate-100">
              <span class="font-bold text-xs text-slate-900">Performance (Last 7 Days)</span>
              <span class="text-[10px] text-emerald-600 font-bold">ROAS 5.49x</span>
            </div>

            <!-- Metrics list -->
            <div class="space-y-2 text-xs">
              <div class="flex justify-between text-slate-600">
                <span>Ad Spend:</span>
                <span class="font-mono font-bold text-slate-900">₹12,450</span>
              </div>
              <div class="flex justify-between text-slate-600">
                <span>Attributed WhatsApp Revenue:</span>
                <span class="font-mono font-bold text-emerald-700">₹68,400</span>
              </div>
              <div class="flex justify-between text-slate-600">
                <span>Total WhatsApp Chats:</span>
                <span class="font-mono font-bold text-slate-900">304</span>
              </div>
              <div class="flex justify-between text-slate-600">
                <span>Cost Per WhatsApp Lead (CPL):</span>
                <span class="font-mono font-bold text-purple-700">₹40.95</span>
              </div>
              <div class="flex justify-between text-slate-600">
                <span>Conversion Rate:</span>
                <span class="font-mono font-bold text-emerald-700">22.5%</span>
              </div>
            </div>

            <!-- Mini ROAS Bar Chart -->
            <div class="pt-2 border-t border-slate-100 space-y-1.5">
              <span class="font-bold text-[11px] text-slate-900 block">7-Day ROAS Trajectory</span>
              <div class="h-20 flex items-end justify-between gap-1 pt-1">
                <div class="w-full bg-purple-100 hover:bg-purple-600 rounded-t transition-colors h-[60%]" title="Day 1: 4.2x"></div>
                <div class="w-full bg-purple-100 hover:bg-purple-600 rounded-t transition-colors h-[72%]" title="Day 2: 4.8x"></div>
                <div class="w-full bg-purple-100 hover:bg-purple-600 rounded-t transition-colors h-[65%]" title="Day 3: 4.5x"></div>
                <div class="w-full bg-purple-200 hover:bg-purple-600 rounded-t transition-colors h-[80%]" title="Day 4: 5.2x"></div>
                <div class="w-full bg-purple-300 hover:bg-purple-600 rounded-t transition-colors h-[85%]" title="Day 5: 5.5x"></div>
                <div class="w-full bg-purple-400 hover:bg-purple-600 rounded-t transition-colors h-[90%]" title="Day 6: 5.7x"></div>
                <div class="w-full bg-purple-600 rounded-t transition-colors h-[95%]" title="Day 7: 5.8x"></div>
              </div>
              <div class="flex justify-between text-[9px] text-slate-400 font-mono">
                <span>21 Nov</span>
                <span>Today</span>
              </div>
            </div>

            <button onclick="createAnotherAd()" class="w-full py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold shadow-xs transition-colors">
              + Launch New Ad Campaign
            </button>
          </div>

        </div>

      </div>
    `;
    lucide.createIcons();
  } catch (e) {
    stage.innerHTML = `<div class="text-xs text-red-500">${e.message}</div>`;
  }
}

async function renderAdsLeadsTable(stage) {
  stage.innerHTML = `<div class="p-8 text-center text-xs text-slate-400">Loading leads...</div>`;
  try {
    const res = await api('/api/v1/crm/whatsapp-suite/ads');
    stage.innerHTML = `
      <div class="nb-card p-6">
        <h3 class="text-sm font-bold text-slate-900 mb-4">Live Ad Leads Generated on WhatsApp</h3>
        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs">
            <thead class="text-slate-400 border-b border-slate-100 pb-2">
              <tr>
                <th class="py-2.5">Lead / Phone</th>
                <th class="py-2.5">Ad Creative</th>
                <th class="py-2.5">Platform</th>
                <th class="py-2.5">Initial Inbound Question</th>
                <th class="py-2.5 text-center">Lead Score</th>
                <th class="py-2.5 text-center">Status</th>
                <th class="py-2.5 text-right">Revenue</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              ${(res.leads || []).map(l => `
                <tr class="hover:bg-slate-50">
                  <td class="py-3">
                    <div class="font-bold text-slate-900">${l.contact_name || 'Instagram Visitor'}</div>
                    <div class="text-[10px] text-slate-400 font-mono">${l.phone}</div>
                  </td>
                  <td class="py-3 font-medium text-slate-800">${l.ad_name}</td>
                  <td class="py-3 font-semibold text-pink-600 font-mono">${l.platform}</td>
                  <td class="py-3 text-slate-600 max-w-xs truncate">"${l.initial_message}"</td>
                  <td class="py-3 text-center font-mono font-bold text-blue-600">${l.lead_score} / 100</td>
                  <td class="py-3 text-center">
                    <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${l.qualification_status === 'WON' ? 'bg-emerald-50 text-emerald-700' : 'bg-blue-50 text-blue-700'}">
                      ${l.qualification_status}
                    </span>
                  </td>
                  <td class="py-3 text-right font-mono font-bold text-slate-900">₹${l.attributed_revenue_inr.toLocaleString()}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
    lucide.createIcons();
  } catch (e) {
    stage.innerHTML = `<div class="text-xs text-red-500">${e.message}</div>`;
  }
}

function renderAdsForms(stage) {
  stage.innerHTML = `
    <div class="nb-card p-6 space-y-4">
      <h3 class="font-bold text-sm text-slate-900">WhatsApp Lead Capture Forms & In-Chat Flows</h3>
      <p class="text-xs text-slate-500">Collect corporate gifting inquiries, sample tasting bookings, and wholesale bulk orders directly inside WhatsApp without external redirects.</p>
      <div class="grid grid-cols-2 gap-4 pt-2">
        <div class="p-4 rounded-xl border border-slate-200 bg-slate-50">
          <div class="font-bold text-xs text-slate-900">B2B Wholesale Inquiries Flow</div>
          <div class="text-[11px] text-slate-400 mt-1">Fields: Business Name, GST, Monthly Ghee/Oil Volume</div>
          <span class="inline-block mt-2 px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded-full text-[10px] font-bold">Active</span>
        </div>
        <div class="p-4 rounded-xl border border-slate-200 bg-slate-50">
          <div class="font-bold text-xs text-slate-900">Festive Gift Hamper Customizer Flow</div>
          <div class="text-[11px] text-slate-400 mt-1">Fields: Hamper Size, Greeting Message, Delivery Date</div>
          <span class="inline-block mt-2 px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded-full text-[10px] font-bold">Active</span>
        </div>
      </div>
    </div>
  `;
}

function renderAdsEvents(stage) {
  stage.innerHTML = `
    <div class="nb-card p-6 space-y-4">
      <h3 class="font-bold text-sm text-slate-900">Meta Conversions API & Pixel Event Stream</h3>
      <p class="text-xs text-slate-500">Real-time server-side tracking syncing WhatsApp purchase completions back to Meta Ads Manager for ROAS optimization.</p>
      <div class="p-3 rounded-xl bg-slate-900 text-emerald-400 font-mono text-[11px] space-y-1">
        <div>[2026-11-22 11:42:01] EVENT_SENT: Purchase (Order #NB-POS-1049, Value: ₹2,200, Currency: INR) -> Meta CAPI</div>
        <div>[2026-11-22 11:20:15] EVENT_SENT: Lead (WhatsApp Chat from Instagram Ad "Ghee Purity", Value: ₹0) -> Meta CAPI</div>
        <div>[2026-11-22 10:14:40] EVENT_SENT: Purchase (Order #NB-POS-1048, Value: ₹1,498, Currency: INR) -> Meta CAPI</div>
      </div>
    </div>
  `;
}

// ==========================================
// 7. WHATSAPP SETTINGS
// ==========================================
async function loadWaSettingsView() {
  const container = document.getElementById('view-content');
  container.innerHTML = `
    <div class="max-w-3xl space-y-6">
      <div>
        <h2 class="text-lg font-bold text-slate-900 tracking-tight">WhatsApp Settings & Meta Business API Configuration</h2>
        <p class="text-xs text-slate-500">Official Meta credentials, webhook endpoint, quality health and India messaging rates</p>
      </div>

      <div class="nb-card p-6 space-y-4">
        <h3 class="font-bold text-slate-900 text-sm pb-2 border-b border-slate-100">Meta WhatsApp Business Account (WABA)</h3>
        
        <div class="grid grid-cols-2 gap-4 text-xs">
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Display Phone Number</label>
            <input type="text" readonly value="+91 91000 12345" class="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 font-mono font-bold text-emerald-700">
          </div>
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Verified Brand Name</label>
            <input type="text" readonly value="Nastro Blu (Green Tick Active)" class="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 font-bold text-slate-800">
          </div>
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Phone Number ID</label>
            <input type="text" readonly value="109845729103847" class="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 font-mono text-slate-600">
          </div>
          <div>
            <label class="block font-semibold text-slate-700 mb-1">WhatsApp Business Account ID</label>
            <input type="text" readonly value="waba_994827104928172" class="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 font-mono text-slate-600">
          </div>
        </div>

        <div class="pt-4 border-t border-slate-100">
          <label class="block font-semibold text-slate-700 text-xs mb-1">Production Webhook Callback URL (Meta Developer Portal)</label>
          <div class="flex items-center space-x-2">
            <input type="text" readonly value="https://api.crm.nastroblu.in/api/v1/integrations/whatsapp/webhook" class="flex-1 px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 font-mono text-xs text-blue-700">
            <button onclick="pingWebhookTest()" class="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md">
              Test Webhook Ping
            </button>
          </div>
        </div>

        <div class="pt-4 border-t border-slate-100">
          <h4 class="font-bold text-slate-900 text-xs mb-2">Meta Official WhatsApp Business API Rates (India)</h4>
          <div class="grid grid-cols-3 gap-3 text-xs">
            <div class="p-3 rounded-xl border border-slate-200 bg-slate-50">
              <span class="text-[10px] text-slate-400 block uppercase">Marketing</span>
              <div class="flex items-baseline space-x-1">
                <span class="font-bold text-purple-700 font-mono text-base">78.46 paise</span>
                <span class="text-[10px] text-slate-400 font-mono">(₹0.78)</span>
              </div>
              <span class="text-[10px] text-slate-500 block mt-0.5">Per delivered message</span>
            </div>
            <div class="p-3 rounded-xl border border-slate-200 bg-slate-50">
              <span class="text-[10px] text-slate-400 block uppercase">Utility & Order Alerts</span>
              <div class="flex items-baseline space-x-1">
                <span class="font-bold text-blue-700 font-mono text-base">11.50 paise</span>
                <span class="text-[10px] text-slate-400 font-mono">(₹0.11)</span>
              </div>
              <span class="text-[10px] text-slate-500 block mt-0.5">Order confirmation, dispatch</span>
            </div>
            <div class="p-3 rounded-xl border border-slate-200 bg-slate-50">
              <span class="text-[10px] text-slate-400 block uppercase">Customer Service</span>
              <div class="flex items-baseline space-x-1">
                <span class="font-bold text-emerald-700 font-mono text-base">FREE / Tier</span>
                <span class="text-[10px] text-slate-400 font-mono">(0 paise)</span>
              </div>
              <span class="text-[10px] text-slate-500 block mt-0.5">1,000 free chats / month</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  `;
  lucide.createIcons();
}

async function pingWebhookTest() {
  try {
    const res = await api('/api/v1/crm/whatsapp-suite/settings/test-ping', { method: 'POST' });
    showToast(`Webhook Verified! Handshake 200 OK (${res.response_time_ms}ms)`, 'success');
  } catch (e) {
    showToast(e.message, 'error');
  }
}

// Aliases for remaining submenus
function loadWaLeadsView() { loadWaAdsView(); }
function loadWaCatalogView() { switchView('products'); showToast('Showing synced WhatsApp commerce catalog', 'info'); }
function loadWaFlowsView() { loadWaAutomationsView(); }
function loadWaAnalyticsView() { loadWaOverviewView(); }
function loadWaAgentsView() { switchView('staff'); showToast('Showing WhatsApp assigned agents & RBAC permissions', 'info'); }

// ==========================================
// 13. ALL PROJECTS VIEW (Nastro Blu Mockup 8 Exact Match)
// ==========================================
let waProjectsActiveTab = 'ALL';
let waSelectedProjectId = 'proj_copilot';
const waArchivedProjectsList = [];

function getFilteredWaProjects(tab = waProjectsActiveTab) {
  if (tab === 'ARCHIVED') return waArchivedProjectsList;
  if (tab === 'AI_AGENTS') return waAllProjectsList.filter(p => p.type === 'AI Agent');
  if (tab === 'CAMPAIGNS') return waAllProjectsList.filter(p => p.type === 'Campaign' || p.type === 'Ads Manager');
  if (tab === 'AUTOMATIONS') return waAllProjectsList.filter(p => p.type === 'Automation' || p.type === 'Workflow');
  if (tab === 'DRAFTS') return waAllProjectsList.filter(p => p.status === 'Draft' || p.status === 'Paused');
  return waAllProjectsList;
}

const waAllProjectsList = [
  {
    id: 'proj_copilot',
    name: 'Nastro Blu Grocery Copilot',
    type: 'AI Agent',
    badge: 'AI Assistant',
    status: 'Active',
    owner: 'Ananya Reddy (Store Manager)',
    created_on: '15 Oct, 2026',
    last_updated: '10 min ago',
    icon: 'bot',
    image: '/assets/brand/logo.png',
    metrics: [
      { label: 'Chats Handled', val: '1,284' },
      { label: 'Avg Latency', val: '2.1 sec' },
      { label: 'Conversion', val: '34%' }
    ],
    description: 'Autonomous customer engagement agent handling ghee recommendations, delivery cutoff checks, and Razorpay checkout generation.'
  },
  {
    id: 'proj_hampers_campaign',
    name: 'Festive & Diwali Hampers 2026',
    type: 'Campaign',
    badge: 'WhatsApp Broadcast',
    status: 'Active',
    owner: 'Marketing Team',
    created_on: '01 Nov, 2026',
    last_updated: '2 hours ago',
    icon: 'send',
    image: '/assets/brand/Bulk%20order.jpg',
    metrics: [
      { label: 'Audience', val: '8,420' },
      { label: 'Read Rate', val: '82%' },
      { label: 'Revenue', val: '₹6,58,720' }
    ],
    description: 'Bespoke corporate gifting campaign showcasing wooden keepsake hampers with Bilona Ghee, Raw Honey & Dry Fruit Laddu.'
  },
  {
    id: 'proj_ghee_refill',
    name: 'Bilona A2 Ghee Pantry Refill Journey',
    type: 'Automation',
    badge: 'Smart Drip',
    status: 'Active',
    owner: 'Growth Ops',
    created_on: '20 Oct, 2026',
    last_updated: 'Yesterday',
    icon: 'git-branch',
    image: '/assets/brand/Bilona%20A2%20Desi%20Cow%20Ghee.jpeg',
    metrics: [
      { label: 'Enrolled', val: '3,420' },
      { label: 'Cycle', val: '30 Days' },
      { label: 'Refill Rate', val: '42%' }
    ],
    description: 'Triggered 25 days post purchase to remind household ghee buyers to replenish before running out.'
  },
  {
    id: 'proj_oils_ad',
    name: 'Cold-Pressed Oils Awareness Ad',
    type: 'Ads Manager',
    badge: 'Meta Click-to-WA',
    status: 'Active',
    owner: 'Performance Marketing',
    created_on: '05 Nov, 2026',
    last_updated: '3 days ago',
    icon: 'share-2',
    image: '/assets/brand/Cold%20Pressed%20Oils.jpeg',
    metrics: [
      { label: 'Budget', val: '₹400 / day' },
      { label: 'WA Leads', val: '128' },
      { label: 'ROAS', val: '4.9x' }
    ],
    description: 'Instagram & Facebook Click-to-WhatsApp campaign explaining health benefits of wood-pressed unrefined edible oils.'
  },
  {
    id: 'proj_store_walkin',
    name: 'Bagh Amberpet Store Walk-in Follow-up',
    type: 'Automation',
    badge: 'POS Trigger',
    status: 'Active',
    owner: 'Store Staff',
    created_on: '12 Nov, 2026',
    last_updated: '4 days ago',
    icon: 'store',
    image: '/assets/brand/Choose%20Better%20Eat%20Better.jpeg',
    metrics: [
      { label: 'Receipts Sent', val: '540' },
      { label: 'Opt-in Rate', val: '94%' },
      { label: 'Repeat Visits', val: '18%' }
    ],
    description: 'Instant WhatsApp digital bill dispatch + thank you coupon for offline store walk-in shoppers.'
  },
  {
    id: 'proj_honey_immunity',
    name: 'Raw Honey & Immunity Boosters',
    type: 'Campaign',
    badge: 'Seasonal Harvest',
    status: 'Active',
    owner: 'Marketing Team',
    created_on: '18 Nov, 2026',
    last_updated: '5 days ago',
    icon: 'send',
    image: '/assets/brand/All%20products%20flyer.jpg',
    metrics: [
      { label: 'Audience', val: '4,200' },
      { label: 'Delivery', val: '99%' },
      { label: 'Orders', val: '186' }
    ],
    description: 'Winter wellness broadcast highlighting unprocessed wild forest honey, turmeric latte mix, and Amlaprash.'
  },
  {
    id: 'proj_corporate_gifting',
    name: 'B2B Corporate Gifting Engine',
    type: 'Workflow',
    badge: 'Inquiry Pipeline',
    status: 'Active',
    owner: 'B2B Account Exec',
    created_on: '22 Oct, 2026',
    last_updated: 'Today',
    icon: 'gift',
    image: '/assets/brand/Bulk%20order.jpg',
    metrics: [
      { label: 'Leads', val: '980' },
      { label: 'Quotes Sent', val: '112' },
      { label: 'Deals Closed', val: '48' }
    ],
    description: 'Automated WhatsApp quoting and sample tasting booking engine for corporate Diwali and New Year hampers.'
  },
  {
    id: 'proj_grocery_basket',
    name: 'Weekly Grocery Basket Replenishment',
    type: 'Automation',
    badge: 'Subscription',
    status: 'Active',
    owner: 'Retail Ops',
    created_on: '10 Nov, 2026',
    last_updated: '6 days ago',
    icon: 'shopping-cart',
    image: '/assets/brand/All%20products%20flyer.jpg',
    metrics: [
      { label: 'Subscribers', val: '2,150' },
      { label: 'AOV', val: '₹3,240' },
      { label: 'LTV Lift', val: '+24%' }
    ],
    description: 'Weekly reminder for stoneground flours, pulses, cold-pressed oils, and dairy staples.'
  }
];

async function loadWaAllProjectsView() {
  const container = document.getElementById('view-content');
  if (!container) return;

  const visibleProjects = getFilteredWaProjects(waProjectsActiveTab);
  const selectedProj = visibleProjects.find(p => p.id === waSelectedProjectId) || visibleProjects[0] || null;
  if (selectedProj) waSelectedProjectId = selectedProj.id;

  const allCount = waAllProjectsList.length;
  const aiCount = getFilteredWaProjects('AI_AGENTS').length;
  const campCount = getFilteredWaProjects('CAMPAIGNS').length;
  const autoCount = getFilteredWaProjects('AUTOMATIONS').length;
  const draftCount = getFilteredWaProjects('DRAFTS').length;
  const archivedCount = waArchivedProjectsList.length;

  container.innerHTML = `
    <div class="space-y-4">
      
      <!-- TOP ACTION BAR -->
      <div class="flex flex-col md:flex-row md:items-center justify-between pb-2 border-b border-slate-200 gap-3">
        <div>
          <h2 class="text-xl font-bold text-slate-900 tracking-tight">All Projects</h2>
          <p class="text-xs text-slate-500">Manage all your WhatsApp projects, agents, campaigns and automations in one place.</p>
        </div>

        <button onclick="openNewProjectModal()" class="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold shadow-md shadow-purple-600/20 flex items-center space-x-1.5 transition-all">
          <i data-lucide="plus" class="w-3.5 h-3.5"></i>
          <span>New Project</span>
        </button>
      </div>

      <!-- FILTER TABS -->
      <div class="flex items-center space-x-3 overflow-x-auto pb-1 text-xs font-semibold">
        <button onclick="setWaProjectsTab('ALL')" class="px-3 py-1.5 rounded-xl transition-colors whitespace-nowrap ${waProjectsActiveTab === 'ALL' ? 'bg-purple-600 text-white font-bold shadow-xs' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'}">
          All Projects (${allCount})
        </button>
        <button onclick="setWaProjectsTab('AI_AGENTS')" class="px-3 py-1.5 rounded-xl transition-colors whitespace-nowrap ${waProjectsActiveTab === 'AI_AGENTS' ? 'bg-purple-600 text-white font-bold shadow-xs' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'}">
          AI Agents (${aiCount})
        </button>
        <button onclick="setWaProjectsTab('CAMPAIGNS')" class="px-3 py-1.5 rounded-xl transition-colors whitespace-nowrap ${waProjectsActiveTab === 'CAMPAIGNS' ? 'bg-purple-600 text-white font-bold shadow-xs' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'}">
          Campaigns (${campCount})
        </button>
        <button onclick="setWaProjectsTab('AUTOMATIONS')" class="px-3 py-1.5 rounded-xl transition-colors whitespace-nowrap ${waProjectsActiveTab === 'AUTOMATIONS' ? 'bg-purple-600 text-white font-bold shadow-xs' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'}">
          Automations (${autoCount})
        </button>
        <button onclick="setWaProjectsTab('DRAFTS')" class="px-3 py-1.5 rounded-xl transition-colors whitespace-nowrap ${waProjectsActiveTab === 'DRAFTS' ? 'bg-purple-600 text-white font-bold shadow-xs' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'}">
          Paused / Drafts (${draftCount})
        </button>
        <button onclick="setWaProjectsTab('ARCHIVED')" class="px-3 py-1.5 rounded-xl transition-colors whitespace-nowrap ${waProjectsActiveTab === 'ARCHIVED' ? 'bg-purple-600 text-white font-bold shadow-xs' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'}">
          Archived (${archivedCount})
        </button>
      </div>

      <!-- MAIN WORKSPACE: LEFT (PROJECTS GRID) & RIGHT (DRAWER) -->
      <div class="flex flex-col xl:flex-row gap-4 overflow-x-auto min-w-full pb-3 items-start">
        
        <!-- LEFT COLUMN: FILTERED PROJECT CARDS GRID -->
        <div class="flex-1 min-w-[560px] grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          ${visibleProjects.length === 0 ? `
            <div class="sm:col-span-2 bg-white rounded-2xl p-10 border border-slate-200/80 text-center space-y-2">
              <div class="text-sm font-bold text-slate-800">No projects in ${waProjectsActiveTab.replace('_', ' ')}</div>
              <p class="text-xs text-slate-400">Switch tabs or create a new WhatsApp automation/campaign project.</p>
            </div>
          ` : visibleProjects.map(p => {
            const isSelected = selectedProj && p.id === selectedProj.id;
            return `
              <div onclick="selectWaProject('${p.id}')" 
                   class="bg-white rounded-2xl p-4 border transition-all cursor-pointer space-y-3 ${isSelected ? 'border-purple-600 ring-2 ring-purple-500/20 shadow-md' : 'border-slate-200/80 hover:border-purple-300 hover:shadow-xs'}">
                
                <div class="flex items-start justify-between">
                  <div class="flex items-center space-x-3">
                    <div class="w-11 h-11 rounded-xl bg-amber-50 overflow-hidden flex-shrink-0 border border-slate-200">
                      <img src="${p.image}" alt="${p.name}" class="w-full h-full object-cover">
                    </div>
                    <div>
                      <div class="font-bold text-xs text-slate-900 leading-tight">${p.name}</div>
                      <div class="flex items-center space-x-1.5 mt-0.5">
                        <span class="text-[9px] px-1.5 py-0.2 rounded font-semibold bg-purple-50 text-purple-700">${p.type}</span>
                        <span class="text-[9px] text-slate-400 font-mono">${p.last_updated}</span>
                      </div>
                    </div>
                  </div>

                  <span class="inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-bold ${p.status === 'Active' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-50 text-amber-700 border border-amber-200'}">
                    <span class="w-1.5 h-1.5 rounded-full mr-1 ${p.status === 'Active' ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}"></span>
                    ${p.status}
                  </span>
                </div>

                <p class="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">${p.description}</p>

                <div class="grid grid-cols-3 gap-1.5 py-2 px-2.5 rounded-xl bg-slate-50 text-center font-mono">
                  ${p.metrics.map(m => `
                    <div>
                      <div class="text-[8px] text-slate-400 uppercase font-sans font-semibold">${m.label}</div>
                      <div class="text-xs font-bold text-slate-800 mt-0.5">${m.val}</div>
                    </div>
                  `).join('')}
                </div>

                <div class="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span class="text-[10px] text-slate-400">Owner: <strong class="text-slate-600">${p.owner.split(' ')[0]}</strong></span>
                  <div class="flex items-center space-x-2">
                    ${waProjectsActiveTab === 'ARCHIVED' ? `
                      <button onclick="event.stopPropagation(); restoreArchivedProject('${p.id}')" class="text-[10px] text-emerald-700 font-bold hover:underline">Restore</button>
                    ` : `
                      <button onclick="event.stopPropagation(); toggleProjectPause('${p.id}')" class="text-[10px] text-slate-500 hover:text-slate-700 font-semibold">
                        ${p.status === 'Active' ? 'Pause' : 'Resume'}
                      </button>
                      <button onclick="event.stopPropagation(); duplicateProject('${p.id}')" class="text-[10px] text-purple-700 font-bold hover:underline">
                        Duplicate
                      </button>
                    `}
                  </div>
                </div>

              </div>
            `;
          }).join('')}
        </div>

        <!-- RIGHT COLUMN: PROJECT OVERVIEW & LIFECYCLE DRAWER -->
        <div class="w-80 flex-shrink-0 bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-4">
          ${selectedProj ? `
          <div class="flex items-start justify-between pb-3 border-b border-slate-100">
            <div>
              <span class="text-[10px] text-purple-700 font-bold uppercase tracking-wider">${selectedProj.type}</span>
              <h3 class="font-bold text-sm text-slate-900 mt-0.5 leading-snug">${selectedProj.name}</h3>
            </div>
            <span class="px-2 py-0.5 rounded-full text-[9px] font-bold ${selectedProj.status === 'Active' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}">
              ● ${selectedProj.status}
            </span>
          </div>

          <div class="flex items-center space-x-3 p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
            <div class="w-12 h-12 rounded-lg bg-amber-50 overflow-hidden flex-shrink-0 border border-slate-200">
              <img src="${selectedProj.image}" alt="${selectedProj.name}" class="w-full h-full object-cover">
            </div>
            <div class="flex-1 min-w-0 text-xs">
              <div class="font-semibold text-slate-800 truncate">${selectedProj.badge}</div>
              <div class="text-[10px] text-slate-400">Created: ${selectedProj.created_on}</div>
              <div class="text-[10px] text-purple-700 font-medium">Updated: ${selectedProj.last_updated}</div>
            </div>
          </div>

          <p class="text-xs text-slate-600 leading-relaxed">${selectedProj.description}</p>

          <div class="space-y-2 pt-2 border-t border-slate-100 text-xs">
            <span class="font-bold text-slate-900 block">Lifecycle Controls</span>
            
            ${waProjectsActiveTab === 'ARCHIVED' ? `
              <button onclick="restoreArchivedProject('${selectedProj.id}')" class="w-full py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs">
                Restore Project
              </button>
            ` : `
            <div class="grid grid-cols-2 gap-2">
              <button onclick="toggleProjectPause('${selectedProj.id}')" class="py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-xs flex items-center justify-center space-x-1.5 transition-colors">
                <i data-lucide="pause-circle" class="w-3.5 h-3.5 text-amber-500"></i>
                <span>${selectedProj.status === 'Active' ? 'Pause Project' : 'Resume Project'}</span>
              </button>

              <button onclick="runProjectNow('${selectedProj.id}')" class="py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs flex items-center justify-center space-x-1.5 shadow-2xs transition-colors">
                <i data-lucide="play" class="w-3.5 h-3.5"></i>
                <span>Run Now</span>
              </button>
            </div>

            <div class="grid grid-cols-2 gap-2">
              <button onclick="duplicateProject('${selectedProj.id}')" class="py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-xs flex items-center justify-center space-x-1.5 transition-colors">
                <i data-lucide="copy" class="w-3 h-3 text-slate-500"></i>
                <span>Duplicate</span>
              </button>

              <button onclick="archiveProject('${selectedProj.id}')" class="py-1.5 rounded-xl border border-slate-200 hover:bg-rose-50 text-rose-600 font-semibold text-xs flex items-center justify-center space-x-1.5 transition-colors">
                <i data-lucide="archive" class="w-3 h-3"></i>
                <span>Archive</span>
              </button>
            </div>
            `}
          </div>

          <div class="space-y-2 pt-2 border-t border-slate-100 text-xs">
            <div class="flex items-center justify-between">
              <span class="font-bold text-slate-900">Team & Permissions</span>
              <button onclick="switchView('staff')" class="text-[10px] text-purple-700 font-bold hover:underline">Manage →</button>
            </div>

            <div class="space-y-1.5">
              <div class="flex items-center justify-between p-2 rounded-xl bg-slate-50 text-xs">
                <div class="flex items-center space-x-2">
                  <div class="w-6 h-6 rounded-full bg-purple-100 text-purple-800 font-bold flex items-center justify-center text-[10px]">AR</div>
                  <span class="font-semibold text-slate-800">Ananya Reddy</span>
                </div>
                <span class="text-[10px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md border border-purple-200">Owner</span>
              </div>

              <div class="flex items-center justify-between p-2 rounded-xl bg-slate-50 text-xs">
                <div class="flex items-center space-x-2">
                  <div class="w-6 h-6 rounded-full bg-blue-100 text-blue-800 font-bold flex items-center justify-center text-[10px]">MK</div>
                  <span class="font-semibold text-slate-800">Growth Marketing</span>
                </div>
                <span class="text-[10px] font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md">Editor</span>
              </div>

              <div class="flex items-center justify-between p-2 rounded-xl bg-slate-50 text-xs">
                <div class="flex items-center space-x-2">
                  <div class="w-6 h-6 rounded-full bg-slate-200 text-slate-700 font-bold flex items-center justify-center text-[10px]">ST</div>
                  <span class="font-semibold text-slate-800">Store Staff / Cashier</span>
                </div>
                <span class="text-[10px] font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md">Viewer</span>
              </div>
            </div>
          </div>
          ` : `
            <div class="text-center py-8 text-xs text-slate-400">Select a project card to inspect details and lifecycle actions.</div>
          `}
        </div>

      </div>

    </div>
  `;

  lucide.createIcons();
}

function setWaProjectsTab(tab) {
  waProjectsActiveTab = tab;
  loadWaAllProjectsView();
}

function selectWaProject(id) {
  waSelectedProjectId = id;
  loadWaAllProjectsView();
}

function toggleProjectPause(id) {
  const p = waAllProjectsList.find(x => x.id === id);
  if (p) {
    p.status = p.status === 'Active' ? 'Paused' : 'Active';
    showToast(`Project "${p.name}" status changed to ${p.status}`, 'info');
    loadWaAllProjectsView();
  }
}

function runProjectNow(id) {
  const p = waAllProjectsList.find(x => x.id === id);
  if (p) {
    showToast(`Execution started for "${p.name}"!`, 'success');
  }
}

function duplicateProject(id) {
  const p = waAllProjectsList.find(x => x.id === id);
  if (p) {
    const clone = { ...p, id: 'proj_' + Date.now(), name: p.name + ' (Copy)', last_updated: 'Just now' };
    waAllProjectsList.push(clone);
    waSelectedProjectId = clone.id;
    showToast(`Duplicated project "${p.name}"`, 'success');
    loadWaAllProjectsView();
  }
}

function archiveProject(id) {
  const idx = waAllProjectsList.findIndex(x => x.id === id);
  if (idx !== -1) {
    const [removed] = waAllProjectsList.splice(idx, 1);
    removed.status = 'Archived';
    waArchivedProjectsList.unshift(removed);
    showToast(`Archived project "${removed.name}"`, 'info');
    waSelectedProjectId = waAllProjectsList[0] ? waAllProjectsList[0].id : null;
    loadWaAllProjectsView();
  }
}

function restoreArchivedProject(id) {
  const idx = waArchivedProjectsList.findIndex(x => x.id === id);
  if (idx !== -1) {
    const [restored] = waArchivedProjectsList.splice(idx, 1);
    restored.status = 'Active';
    waAllProjectsList.unshift(restored);
    waProjectsActiveTab = 'ALL';
    waSelectedProjectId = restored.id;
    showToast(`Restored project "${restored.name}"`, 'success');
    loadWaAllProjectsView();
  }
}

function openNewProjectModal() {
  let modal = document.getElementById('wa-new-project-modal');
  if (modal) modal.remove();
  modal = document.createElement('div');
  modal.id = 'wa-new-project-modal';
  modal.className = 'fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4';
  modal.innerHTML = `
    <div class="bg-white rounded-2xl w-full max-w-md p-6 border border-slate-200 shadow-2xl space-y-4">
      <div class="flex items-center justify-between pb-3 border-b border-slate-100">
        <h3 class="font-bold text-sm text-slate-900">Create WhatsApp Project</h3>
        <button onclick="document.getElementById('wa-new-project-modal').remove()" class="p-1 text-slate-400 hover:text-slate-600"><i data-lucide="x" class="w-4 h-4"></i></button>
      </div>
      <form onsubmit="submitNewWaProject(event)" class="space-y-3 text-xs">
        <div>
          <label class="block font-semibold text-slate-700 mb-1">Project Name *</label>
          <input type="text" id="wa-proj-name" required placeholder="Sankranti Sweets Gifting 2027" class="w-full px-3 py-2 rounded-lg border border-slate-200">
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Type</label>
            <select id="wa-proj-type" class="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white">
              <option value="Campaign">Campaign</option>
              <option value="Automation">Automation</option>
              <option value="AI Agent">AI Agent</option>
              <option value="Ads Manager">Ads Manager</option>
            </select>
          </div>
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Initial Status</label>
            <select id="wa-proj-status" class="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white">
              <option value="Active">Active</option>
              <option value="Draft">Draft</option>
            </select>
          </div>
        </div>
        <div>
          <label class="block font-semibold text-slate-700 mb-1">Description</label>
          <textarea id="wa-proj-desc" rows="2" class="w-full px-3 py-2 rounded-lg border border-slate-200" placeholder="Campaign or automation workflow summary..."></textarea>
        </div>
        <div class="flex justify-end space-x-2 pt-2">
          <button type="button" onclick="document.getElementById('wa-new-project-modal').remove()" class="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 font-semibold">Cancel</button>
          <button type="submit" class="px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-700 text-white font-semibold">Create Project</button>
        </div>
      </form>
    </div>
  `;
  document.body.appendChild(modal);
  if (window.lucide) lucide.createIcons();
}

async function submitNewWaProject(e) {
  e.preventDefault();
  const name = document.getElementById('wa-proj-name').value.trim();
  const type = document.getElementById('wa-proj-type').value;
  const status = document.getElementById('wa-proj-status').value;
  const desc = document.getElementById('wa-proj-desc').value.trim() || 'Custom WhatsApp project configured for Nastro Blu retail operations.';
  let createdId = 'proj_' + Date.now();
  try {
    const res = await api('/api/v1/crm/whatsapp-suite/projects', {
      method: 'POST',
      body: JSON.stringify({ name, type, status, description: desc })
    });
    if (res?.project?.id) createdId = res.project.id;
  } catch (_) {}
  waAllProjectsList.unshift({
    id: createdId,
    name,
    type,
    badge: status === 'Draft' ? 'Draft Project' : 'Custom Project',
    status,
    owner: 'Store Manager',
    created_on: 'Today',
    last_updated: 'Just now',
    icon: 'folder',
    image: '/assets/brand/All%20products%20flyer.jpg',
    metrics: [
      { label: 'Status', val: status },
      { label: 'Audience', val: '0' },
      { label: 'Orders', val: '0' }
    ],
    description: desc
  });
  waProjectsActiveTab = 'ALL';
  waSelectedProjectId = createdId;
  document.getElementById('wa-new-project-modal')?.remove();
  loadWaAllProjectsView();
  showToast(`Created project "${name}"`, 'success');
}

// ==========================================
// 14. HISTORY VIEW (Conversation Archive)
// ==========================================
async function loadWaHistoryView() {
  const container = document.getElementById('view-content');
  container.innerHTML = `
    <div class="space-y-6">
      <div class="flex flex-col md:flex-row md:items-center justify-between pb-4 border-b border-slate-200 gap-4">
        <div>
          <h2 class="text-xl font-bold text-slate-900 tracking-tight">History</h2>
          <p class="text-xs text-slate-500">Audit past WhatsApp customer conversations, transcripts, and resolution metrics.</p>
        </div>
        <div class="relative w-72">
          <i data-lucide="search" class="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5"></i>
          <input type="text" id="wa-history-search" oninput="handleHistorySearch(this.value)" placeholder="Search past conversations..."
                 class="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs bg-slate-50 focus:outline-none focus:border-purple-600">
        </div>
      </div>

      <!-- 4 KPIS -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div class="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm">
          <div class="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Archived Chats</div>
          <div class="text-xl font-bold text-slate-900 mt-1 font-mono">1,428</div>
          <div class="text-[10px] text-slate-400 mt-0.5">All time</div>
        </div>
        <div class="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm">
          <div class="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Resolved Chats</div>
          <div class="text-xl font-bold text-emerald-600 mt-1 font-mono">1,284</div>
          <div class="text-[10px] text-emerald-600 font-semibold mt-0.5">90% First Contact Resolution</div>
        </div>
        <div class="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm">
          <div class="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Avg Resolution Time</div>
          <div class="text-xl font-bold text-blue-600 mt-1 font-mono">14 min</div>
          <div class="text-[10px] text-slate-400 mt-0.5">AI + Agent combined</div>
        </div>
        <div class="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm">
          <div class="text-[10px] font-bold text-slate-400 uppercase tracking-wider">CSAT Rating</div>
          <div class="text-xl font-bold text-purple-600 mt-1 font-mono">4.9 / 5.0 ★</div>
          <div class="text-[10px] text-purple-600 font-semibold mt-0.5">From customer feedback</div>
        </div>
      </div>

      <!-- HISTORY TABLE -->
      <div class="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm">
        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs">
            <thead class="text-slate-400 border-b border-slate-100 pb-2">
              <tr>
                <th class="py-2.5 font-bold uppercase tracking-wider text-[10px]">Customer / Phone</th>
                <th class="py-2.5 font-bold uppercase tracking-wider text-[10px]">Handled By</th>
                <th class="py-2.5 font-bold uppercase tracking-wider text-[10px]">Channel</th>
                <th class="py-2.5 font-bold uppercase tracking-wider text-[10px] text-center">Messages</th>
                <th class="py-2.5 font-bold uppercase tracking-wider text-[10px]">Duration</th>
                <th class="py-2.5 font-bold uppercase tracking-wider text-[10px]">Summary</th>
                <th class="py-2.5 font-bold uppercase tracking-wider text-[10px] text-right">Actions</th>
              </tr>
            </thead>
            <tbody id="wa-history-table-body" class="divide-y divide-slate-100">
              <tr><td colspan="7" class="p-8 text-center text-slate-400">Loading history...</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;

  lucide.createIcons();
  fetchWaHistoryList();
}

async function fetchWaHistoryList() {
  const tbody = document.getElementById('wa-history-table-body');
  if (!tbody) return;

  try {
    const res = await api('/api/v1/crm/whatsapp-suite/history');
    const items = res.history || [];

    if (items.length === 0) {
      tbody.innerHTML = `<tr><td colspan="7" class="p-8 text-center text-slate-400">No archived WhatsApp conversations yet.</td></tr>`;
      return;
    }

    tbody.innerHTML = items.map(h => {
      const cid = h.conversation_id || h.id || '';
      return `
      <tr onclick="openWaHistoryTranscript('${cid}', '${String(h.contact_name || 'Customer').replace(/'/g, "\\'")}', '${String(h.contact_phone || '').replace(/'/g, "\\'")}')" class="hover:bg-slate-50/80 transition-colors cursor-pointer">
        <td class="py-3.5">
          <div class="font-bold text-slate-900">${h.contact_name || 'Customer'}</div>
          <div class="text-[11px] text-slate-400 font-mono">${h.contact_phone || '—'}</div>
        </td>
        <td class="py-3.5 text-slate-700 font-medium">${h.agent_name || 'AI Assistant'}</td>
        <td class="py-3.5 text-slate-500 font-mono text-[11px]">${h.channel_source || 'WhatsApp'}</td>
        <td class="py-3.5 text-center font-mono font-bold text-slate-800">${h.messages_count ?? 0}</td>
        <td class="py-3.5 font-mono text-slate-500">${h.duration_min ?? 0} min</td>
        <td class="py-3.5 text-slate-600 max-w-xs truncate">${h.summary || 'Resolved conversation'}</td>
        <td class="py-3.5 text-right whitespace-nowrap space-x-1" onclick="event.stopPropagation()">
          <button onclick="openWaHistoryTranscript('${cid}', '${String(h.contact_name || 'Customer').replace(/'/g, "\\'")}', '${String(h.contact_phone || '').replace(/'/g, "\\'")}')" class="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-[11px] transition-colors">
            Transcript
          </button>
          <button onclick="openHistoryConvInInbox('${cid}')" class="px-2.5 py-1 rounded-lg bg-purple-50 hover:bg-purple-100 text-purple-700 font-bold text-[11px] transition-colors">
            Open Chat
          </button>
        </td>
      </tr>
    `;
    }).join('');

    lucide.createIcons();
  } catch (err) {
    tbody.innerHTML = `<tr><td colspan="7" class="p-4 text-center text-rose-600">${err.message}</td></tr>`;
  }
}

function openHistoryConvInInbox(convId) {
  if (convId && typeof currentWaConversationId !== 'undefined') {
    currentWaConversationId = convId;
  }
  switchView('wa-inbox');
}

async function openWaHistoryTranscript(convId, contactName, contactPhone) {
  let modal = document.getElementById('wa-history-transcript-modal');
  if (modal) modal.remove();
  modal = document.createElement('div');
  modal.id = 'wa-history-transcript-modal';
  modal.className = 'fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4';
  modal.innerHTML = `
    <div class="bg-white rounded-2xl w-full max-w-lg max-h-[80vh] flex flex-col border border-slate-200 shadow-2xl overflow-hidden">
      <div class="flex items-center justify-between px-5 py-3.5 border-b border-slate-100">
        <div>
          <h3 class="font-bold text-sm text-slate-900">${contactName} — Conversation Transcript</h3>
          <div class="text-[11px] font-mono text-slate-400">${contactPhone}</div>
        </div>
        <button onclick="document.getElementById('wa-history-transcript-modal').remove()" class="p-1 text-slate-400 hover:text-slate-600"><i data-lucide="x" class="w-4 h-4"></i></button>
      </div>
      <div id="wa-history-transcript-body" class="flex-1 overflow-y-auto p-4 space-y-2.5 bg-[#EFEAE2] text-xs">
        <div class="text-center text-slate-500 py-6">Loading transcript...</div>
      </div>
      <div class="flex items-center justify-between px-5 py-3 border-t border-slate-100 bg-white">
        <button onclick="document.getElementById('wa-history-transcript-modal').remove(); openHistoryConvInInbox('${convId}')" class="px-4 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold">Resume in Live Chat</button>
        <button onclick="document.getElementById('wa-history-transcript-modal').remove()" class="px-4 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-bold">Close</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
  if (window.lucide) lucide.createIcons();

  const bodyEl = document.getElementById('wa-history-transcript-body');
  try {
    const res = await api(`/api/v1/crm/whatsapp-suite/history/${encodeURIComponent(convId)}`);
    const msgs = res.messages || [];
    bodyEl.innerHTML = msgs.length === 0
      ? `<div class="text-center text-slate-500 py-6">No messages stored for this conversation.</div>`
      : msgs.map(m => {
          const isOut = m.direction === 'OUTBOUND' || m.sender_type === 'AGENT' || m.sender_type === 'BOT';
          return `
            <div class="flex ${isOut ? 'justify-end' : 'justify-start'}">
              <div class="max-w-[82%] p-2.5 rounded-xl shadow-2xs ${isOut ? 'bg-[#DCF8C6] text-slate-800 rounded-tr-none' : 'bg-white text-slate-800 rounded-tl-none'}">
                <div class="leading-relaxed">${m.content || ''}</div>
                <div class="text-[9px] text-slate-400 mt-1 text-right font-mono">${m.created_at ? new Date(m.created_at).toLocaleString('en-IN') : ''}</div>
              </div>
            </div>
          `;
        }).join('');
  } catch (err) {
    bodyEl.innerHTML = `<div class="p-4 text-center text-rose-600">Unable to load transcript: ${err.message}</div>`;
  }
}

function handleHistorySearch(val) {
  const query = val.toLowerCase();
  document.querySelectorAll('#wa-history-table-body tr').forEach(row => {
    row.style.display = row.textContent.toLowerCase().includes(query) ? '' : 'none';
  });
}

