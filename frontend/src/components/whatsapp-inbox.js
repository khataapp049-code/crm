// WhatsApp Live Chat / Shared Inbox Component — 4-Pane Workspace (AiSensy & Nastro Blu Mockup 1 & 6 Exact Match)
let currentWaConversationId = 'conv_ananya_01';
let activeInboxTab = 'ALL';
let activeCatTab = 'ALL';
let activeCataloguePaneMode = 'PRODUCTS'; // 'PRODUCTS' | 'TEMPLATES' | 'QUICK_REPLIES'
let activeCustTab = 'CUSTOMER';
let inboxSearchQuery = '';
let catSearchQuery = '';

const waQuickRepliesPresets = [
  { title: 'Store Timings & Address', text: 'Namaste! Our Bagh Amberpet flagship store (2-2-18/15/C, Durgabai Deshmukh Colony) is open daily 8 AM – 8 PM.' },
  { title: 'Same-Day Delivery Cutoff', text: 'Orders for Oils, Bilona Ghee & Honey placed before 4:00 PM dispatch the same day across Hyderabad!' },
  { title: 'A2 Ghee Lab Report Guarantee', text: 'Every batch of Nastro Blu Bilona A2 Desi Cow Ghee is 100% pure, churned from curd in earthen pots, with zero preservatives.' },
  { title: 'Corporate Gifting Quotation', text: 'We offer customized wooden & craft festive hampers from ₹1,499 for 25–500+ corporate orders. Share quantity for bulk pricing!' }
];

// Live in-memory shopping cart for current conversation
let liveChatCart = [
  {
    id: 'prod_ghee_1kg',
    title: 'Bilona A2 Desi Cow Ghee',
    variant: '1 kg',
    price: 1799,
    quantity: 1,
    image: '/assets/brand/Bilona%20A2%20Desi%20Cow%20Ghee.jpeg'
  }
];

// Rich Nastro Blu catalogue items for Pane 3
const nastroBluCatalogueItems = [
  {
    id: 'prod_ghee_1kg',
    category: 'Ghee',
    title: 'Bilona A2 Desi Cow Ghee',
    subtitle: 'Traditionally churned • Pure • Nutritious',
    price: 1799,
    unit: '1 kg',
    image: '/assets/brand/Bilona%20A2%20Desi%20Cow%20Ghee.jpeg',
    badge: 'Best Seller',
    actionText: '+ Add'
  },
  {
    id: 'prod_oil_groundnut',
    category: 'Oils',
    title: 'Cold-Pressed Groundnut Oil',
    subtitle: 'Wood-pressed • Pure • Unrefined',
    price: 499,
    unit: '1 L',
    image: '/assets/brand/Cold%20Pressed%20Oils.jpeg',
    badge: 'Cold Pressed',
    actionText: '+ Add'
  },
  {
    id: 'prod_honey_raw',
    category: 'Honey',
    title: 'Forest Raw Honey',
    subtitle: '100% Natural • Unprocessed • Wild flora',
    price: 899,
    unit: '500 g',
    image: '/assets/brand/All%20products%20flyer.jpg',
    badge: 'Wild Forest',
    actionText: '+ Add'
  },
  {
    id: 'prod_sweets_assorted',
    category: 'Sweets',
    title: 'Traditional Sweets',
    subtitle: 'Jaggery • Pure Desi Ghee • Authentic',
    price: 399,
    unit: 'From ₹399',
    image: '/assets/brand/Choose%20Better%20Eat%20Better.jpeg',
    badge: 'Fresh Daily',
    actionText: '+ Add'
  },
  {
    id: 'prod_hamper_festive',
    category: 'Hampers',
    title: 'Festive & Corporate Hampers',
    subtitle: 'Curated gift boxes for every occasion',
    price: 1499,
    unit: 'From ₹1,499',
    image: '/assets/brand/Bulk%20order.jpg',
    badge: 'B2B & Gifting',
    actionText: 'Enquire'
  }
];

// Baseline conversations matching Mockups 1 & 6
let defaultInboxConversations = [
  {
    id: 'conv_ananya_01',
    contact_name: 'Ananya Sharma',
    contact_phone: '+91 98450 32109',
    avatar: 'AS',
    avatarBg: 'bg-emerald-100 text-emerald-800',
    last_message_at: '11:24 AM',
    last_message_preview: 'Can I get 1 kg Bilona A2 ghee? Also, what is the price and delivery time to Hyderabad?',
    status: 'OPEN',
    channel_source: 'WHATSAPP_DIRECT',
    badges: ['Order Enquiry', 'Ghee'],
    unread_count: 3,
    since: 'Mar 2024',
    total_orders: 5,
    total_spent: 8940,
    preferred_categories: ['Ghee', 'Honey', 'Sweets'],
    consent_optin: true,
    last_order: {
      id: '#NB48219',
      items: '2 kg Ghee, 1 L Groundnut Oil',
      date: '25 Nov, 2026',
      status: 'Delivered'
    },
    messages: [
      {
        id: 'msg_1',
        sender_type: 'CUSTOMER',
        direction: 'INBOUND',
        content: 'Hi Nastro Blu! Can I get 1 kg Bilona A2 ghee? Also, what is the price and delivery time to Hyderabad?',
        created_at: '11:12 AM'
      },
      {
        id: 'msg_2',
        sender_type: 'BOT',
        direction: 'OUTBOUND',
        status: 'READ',
        content: 'Namaste Ananya! 🌿\nYes, Bilona A2 Desi Cow Ghee is available.',
        product_card: {
          title: 'Bilona A2 Desi Cow Ghee',
          subtitle: 'Traditionally churned, rich in nutrition and taste.',
          price: '₹1,799 / 1 kg',
          image: '/assets/brand/Bilona%20A2%20Desi%20Cow%20Ghee.jpeg',
          variants: [
            { label: '500 g', price: '₹949' },
            { label: '1 kg', price: '₹1,799', selected: true },
            { label: '2 kg', price: '₹3,499' }
          ]
        },
        created_at: '11:15 AM'
      },
      {
        id: 'msg_3',
        sender_type: 'CUSTOMER',
        direction: 'INBOUND',
        content: 'Great! Please add 1 kg to my cart. Can I pay online?',
        created_at: '11:17 AM'
      },
      {
        id: 'msg_4',
        sender_type: 'BOT',
        direction: 'OUTBOUND',
        status: 'READ',
        content: "Done! I've added 1 kg Bilona A2 ghee to your cart.\nYou can review and pay securely here:",
        cart_card: {
          itemsCount: 1,
          itemName: 'Bilona A2 Desi Cow Ghee - 1 kg',
          total: '₹1,799',
          image: '/assets/brand/Bilona%20A2%20Desi%20Cow%20Ghee.jpeg'
        },
        created_at: '11:18 AM'
      }
    ]
  },
  {
    id: 'conv_rohan_02',
    contact_name: 'Rohan Kulkarni',
    contact_phone: '+91 98765 43210',
    avatar: 'RK',
    avatarBg: 'bg-blue-100 text-blue-800',
    last_message_at: '10:52 AM',
    last_message_preview: 'Need a quote for corporate hamper for 50 clients',
    status: 'OPEN',
    channel_source: 'WHATSAPP_DIRECT',
    badges: ['Corporate Hamper', 'B2B'],
    unread_count: 1,
    since: 'Jan 2024',
    total_orders: 8,
    total_spent: 18420,
    preferred_categories: ['Hampers', 'Ghee', 'Oils'],
    consent_optin: true,
    last_order: {
      id: '#NB47820',
      items: '20 Luxury Gifting Boxes',
      date: '10 Nov, 2026',
      status: 'Delivered'
    },
    messages: [
      {
        id: 'msg_rk_1',
        sender_type: 'CUSTOMER',
        direction: 'INBOUND',
        content: 'Hi Nastro Blu team, need a quotation for 50 customized corporate gift hampers for our annual company summit.',
        created_at: '10:50 AM'
      },
      {
        id: 'msg_rk_2',
        sender_type: 'AGENT',
        direction: 'OUTBOUND',
        status: 'DELIVERED',
        content: 'Namaste Rohan ji! We would love to customize your hampers with Bilona Ghee, Raw Forest Honey, and Dry Fruit Laddu. Let me share our corporate catalogue.',
        created_at: '10:52 AM'
      }
    ]
  },
  {
    id: 'conv_priya_03',
    contact_name: 'Priya Desai',
    contact_phone: '+91 99876 54621',
    avatar: 'PD',
    avatarBg: 'bg-purple-100 text-purple-800',
    last_message_at: '10:41 AM',
    last_message_preview: 'Do you have cold-pressed groundnut oil in 5L tin?',
    status: 'OPEN',
    channel_source: 'WHATSAPP_DIRECT',
    badges: ['Oil', 'Product Enquiry'],
    unread_count: 0,
    since: 'May 2024',
    total_orders: 6,
    total_spent: 11970,
    preferred_categories: ['Oils', 'Honey'],
    consent_optin: true,
    last_order: {
      id: '#NB46912',
      items: '5 L Wood-Pressed Groundnut Oil',
      date: '02 Nov, 2026',
      status: 'Delivered'
    },
    messages: [
      {
        id: 'msg_pd_1',
        sender_type: 'CUSTOMER',
        direction: 'INBOUND',
        content: 'Do you have cold-pressed groundnut oil in 5L tin?',
        created_at: '10:41 AM'
      }
    ]
  },
  {
    id: 'conv_vikram_04',
    contact_name: 'Vikram Mehta',
    contact_phone: '+91 90000 11223',
    avatar: 'VM',
    avatarBg: 'bg-amber-100 text-amber-800',
    last_message_at: '9:58 AM',
    last_message_preview: 'When will my order #NB48219 be delivered to Banjara Hills?',
    status: 'OPEN',
    channel_source: 'WHATSAPP_DIRECT',
    badges: ['Order Tracking'],
    unread_count: 0,
    since: 'Feb 2024',
    total_orders: 3,
    total_spent: 36000,
    preferred_categories: ['Hampers', 'Ghee'],
    consent_optin: true,
    last_order: {
      id: '#NB48219',
      items: '2 kg Ghee, 1 L Groundnut Oil',
      date: '25 Nov, 2026',
      status: 'Delivered'
    },
    messages: [
      {
        id: 'msg_vm_1',
        sender_type: 'CUSTOMER',
        direction: 'INBOUND',
        content: 'When will my order #NB48219 arrive in Banjara Hills?',
        created_at: '9:58 AM'
      }
    ]
  },
  {
    id: 'conv_sneha_05',
    contact_name: 'Sneha Reddy',
    contact_phone: '+91 98490 77654',
    avatar: 'SR',
    avatarBg: 'bg-rose-100 text-rose-800',
    last_message_at: '9:36 AM',
    last_message_preview: 'Are the festive sweets available for store pickup today?',
    status: 'OPEN',
    channel_source: 'WHATSAPP_DIRECT',
    badges: ['Sweets', 'Festive'],
    unread_count: 0,
    since: 'Aug 2024',
    total_orders: 5,
    total_spent: 9780,
    preferred_categories: ['Sweets', 'Snacks'],
    consent_optin: true,
    last_order: {
      id: '#NB45120',
      items: '1 kg Dry Fruit Laddu',
      date: '20 Oct, 2026',
      status: 'Delivered'
    },
    messages: [
      {
        id: 'msg_sr_1',
        sender_type: 'CUSTOMER',
        direction: 'INBOUND',
        content: 'Are the festive sweets available for store pickup today?',
        created_at: '9:36 AM'
      }
    ]
  },
  {
    id: 'conv_karthik_06',
    contact_name: 'Karthik P',
    contact_phone: '+91 98859 33421',
    avatar: 'KP',
    avatarBg: 'bg-teal-100 text-teal-800',
    last_message_at: '8:47 AM',
    last_message_preview: 'I want 50 hampers for our team anniversary celebration',
    status: 'OPEN',
    channel_source: 'WHATSAPP_DIRECT',
    badges: ['Corporate', 'Bulk Order'],
    unread_count: 0,
    since: 'Jun 2024',
    total_orders: 2,
    total_spent: 7500,
    preferred_categories: ['Hampers'],
    consent_optin: true,
    last_order: {
      id: '#NB43110',
      items: '10 Sweet Hampers',
      date: '15 Sep, 2026',
      status: 'Delivered'
    },
    messages: [
      {
        id: 'msg_kp_1',
        sender_type: 'CUSTOMER',
        direction: 'INBOUND',
        content: 'I want 50 hampers for our team anniversary celebration',
        created_at: '8:47 AM'
      }
    ]
  },
  {
    id: 'conv_divya_07',
    contact_name: 'divya',
    contact_phone: '+91 90639 17836',
    avatar: 'DI',
    avatarBg: 'bg-emerald-100 text-emerald-800',
    last_message_at: 'Yesterday',
    last_message_preview: 'hii',
    status: 'OPEN',
    channel_source: 'WHATSAPP_DIRECT',
    badges: ['Retail', 'Online'],
    unread_count: 0,
    since: 'Nov 2026',
    total_orders: 3,
    total_spent: 12450,
    preferred_categories: ['Ghee', 'Honey'],
    consent_optin: true,
    last_order: {
      id: '#NB48210',
      items: '1 kg Bilona Ghee',
      date: '26 Nov, 2026',
      status: 'Delivered'
    },
    messages: [
      {
        id: 'msg_div_1',
        sender_type: 'CUSTOMER',
        direction: 'INBOUND',
        content: 'hi',
        created_at: '11:41 AM'
      },
      {
        id: 'msg_div_2',
        sender_type: 'AGENT',
        direction: 'OUTBOUND',
        status: 'READ',
        content: 'hii',
        created_at: '11:42 AM'
      }
    ]
  }
];

let currentInboxConversations = [...defaultInboxConversations];
let currentConversationData = null;

async function loadWaInboxView() {
  const container = document.getElementById('view-content');
  if (!container) return;

  try {
    // Attempt backend sync for any new conversations, while preserving rich UI mockups
    try {
      const res = await api('/api/v1/crm/whatsapp-suite/inbox/conversations');
      if (res && res.conversations && res.conversations.length > 0) {
        // Merge any server-created records into our rich list if not already present
        res.conversations.forEach(serverConv => {
          if (!currentInboxConversations.some(c => c.id === serverConv.id || c.contact_phone === serverConv.contact_phone)) {
            currentInboxConversations.push({
              id: serverConv.id,
              contact_name: serverConv.contact_name || 'Customer',
              contact_phone: serverConv.contact_phone,
              avatar: (serverConv.contact_name || 'NB').substring(0, 2).toUpperCase(),
              avatarBg: 'bg-purple-100 text-purple-800',
              last_message_at: formatTime(serverConv.last_message_at),
              last_message_preview: serverConv.last_message_preview || 'New message',
              status: serverConv.status || 'OPEN',
              channel_source: serverConv.channel_source || 'WHATSAPP_DIRECT',
              badges: ['WhatsApp Lead'],
              unread_count: 0,
              since: '2026',
              total_orders: 1,
              total_spent: 1799,
              preferred_categories: ['Ghee'],
              consent_optin: true,
              last_order: { id: '#NB48999', items: '1 kg Ghee', date: 'Today', status: 'Confirmed' },
              messages: [
                {
                  id: 'msg_' + Date.now(),
                  sender_type: 'CUSTOMER',
                  direction: 'INBOUND',
                  content: serverConv.last_message_preview || 'Hello Nastro Blu',
                  created_at: 'Just now'
                }
              ]
            });
          }
        });
      }
    } catch (e) {
      console.warn('Backend inbox sync fallback:', e.message);
    }

    // Ensure active conversation is set
    currentConversationData = currentInboxConversations.find(c => c.id === currentWaConversationId) || currentInboxConversations[0];
    if (currentConversationData) {
      currentWaConversationId = currentConversationData.id;
    }

    renderInboxLayout(container);

  } catch (err) {
    container.innerHTML = `
      <div class="p-8 text-center bg-white rounded-2xl border border-slate-200">
        <div class="text-rose-600 font-bold text-sm mb-2">Failed to load WhatsApp Inbox</div>
        <div class="text-slate-500 text-xs mb-4">${err.message}</div>
        <button onclick="loadWaInboxView()" class="px-4 py-2 bg-purple-600 text-white rounded-xl text-xs font-bold shadow-md hover:bg-purple-700 transition-all">
          Retry Connection
        </button>
      </div>
    `;
  }
}

function renderInboxLayout(container) {
  const conv = currentConversationData || currentInboxConversations[0];

  container.innerHTML = `
    <div class="space-y-3.5">
      
      <!-- TOP ACTION BAR MATCHING MOCKUP 1 -->
      <div class="flex flex-col md:flex-row md:items-center justify-between pb-3 border-b border-slate-200 gap-3">
        <div>
          <div class="flex items-center space-x-2">
            <h2 class="text-xl font-bold text-slate-900 tracking-tight">Live Chat</h2>
            <span class="w-5 h-5 rounded-full bg-purple-600 text-white text-[10px] font-bold flex items-center justify-center">
              ${currentInboxConversations.length}
            </span>
          </div>
          <p class="text-xs text-slate-500">Manage customer conversations, orders and enquiries in real time.</p>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <button onclick="openNewChatModal()" class="px-3.5 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold flex items-center space-x-1.5 transition-all shadow-sm">
            <i data-lucide="plus" class="w-3.5 h-3.5"></i>
            <span>New Chat</span>
          </button>

          <button onclick="sendCatalogueToActiveChat()" class="px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center space-x-1.5 transition-all shadow-xs">
            <i data-lucide="send" class="w-3.5 h-3.5 text-purple-600"></i>
            <span>Send Catalogue</span>
          </button>

          <button onclick="handleInboxPosOrder()" class="px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center space-x-1.5 transition-all shadow-xs">
            <i data-lucide="shopping-cart" class="w-3.5 h-3.5 text-blue-600"></i>
            <span>Create Order</span>
          </button>

          <button onclick="openOrderTrackerModal()" class="px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center space-x-1.5 transition-all shadow-xs">
            <i data-lucide="truck" class="w-3.5 h-3.5 text-emerald-600"></i>
            <span>Track Order</span>
          </button>
        </div>
      </div>

      <!-- 4-PANE WORKSPACE (MATCHING MOCKUP 1 & 6) -->
      <div class="flex flex-col lg:flex-row gap-3 overflow-x-auto min-w-full pb-2 lg:h-[calc(100vh-175px)] min-h-[600px]">
        
        <!-- PANE 1: CONVERSATIONS LIST -->
        <div class="w-full lg:w-64 flex-shrink-0 bg-white rounded-2xl border border-slate-200/80 shadow-xs flex flex-col overflow-hidden">
          
          <!-- Category Tabs -->
          <div class="p-3 border-b border-slate-100 space-y-2.5">
            <div class="flex items-center space-x-1.5 text-[11px] font-semibold overflow-x-auto pb-1">
              <button onclick="setInboxTab('ALL')" class="px-2 py-1 rounded-lg whitespace-nowrap transition-colors ${activeInboxTab === 'ALL' ? 'bg-purple-600 text-white font-bold' : 'text-slate-500 hover:bg-slate-100'}">
                All (${currentInboxConversations.length})
              </button>
              <button onclick="setInboxTab('UNASSIGNED')" class="px-2 py-1 rounded-lg whitespace-nowrap transition-colors ${activeInboxTab === 'UNASSIGNED' ? 'bg-purple-600 text-white font-bold' : 'text-slate-500 hover:bg-slate-100'}">
                Open (${currentInboxConversations.filter(c => (c.status || 'OPEN') === 'OPEN').length})
              </button>
              <button onclick="setInboxTab('MY_CHATS')" class="px-2 py-1 rounded-lg whitespace-nowrap transition-colors ${activeInboxTab === 'MY_CHATS' ? 'bg-purple-600 text-white font-bold' : 'text-slate-500 hover:bg-slate-100'}">
                Unread (${currentInboxConversations.filter(c => (c.unread_count || 0) > 0).length})
              </button>
              <button onclick="setInboxTab('TEAM')" class="px-2 py-1 rounded-lg whitespace-nowrap transition-colors ${activeInboxTab === 'TEAM' ? 'bg-purple-600 text-white font-bold' : 'text-slate-500 hover:bg-slate-100'}">
                B2B (${currentInboxConversations.filter(c => (c.badges || []).some(b => /B2B|VIP|Hamper/i.test(b))).length})
              </button>
            </div>

            <!-- Search Bar -->
            <div class="relative">
              <i data-lucide="search" class="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5"></i>
              <input type="text" value="${inboxSearchQuery}" oninput="handleInboxSearch(this.value)" placeholder="Search conversations..."
                     class="w-full pl-8 pr-7 py-1.5 rounded-xl border border-slate-200 text-xs bg-slate-50 focus:outline-none focus:border-purple-600">
              <button class="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600">
                <i data-lucide="sliders-horizontal" class="w-3 h-3"></i>
              </button>
            </div>
          </div>

          <!-- Scrollable Conversation Cards -->
          <div class="flex-1 overflow-y-auto divide-y divide-slate-100" id="inbox-conv-list">
            ${renderConversationsListHtml()}
          </div>

        </div>

        <!-- PANE 2: ACTIVE CHAT THREAD -->
        <div class="flex-1 min-w-[290px] bg-white rounded-2xl border border-slate-200/80 shadow-xs flex flex-col overflow-hidden" id="inbox-chat-pane">
          ${renderActiveChatPaneHtml(conv)}
        </div>

        <!-- PANE 3: NASTRO BLU CATALOGUE / TEMPLATES / QUICK REPLIES -->
        <div class="w-full lg:w-56 xl:w-60 flex-shrink-0 bg-white rounded-2xl border border-slate-200/80 shadow-xs flex flex-col overflow-hidden" id="inbox-catalogue-pane">
          ${renderCataloguePaneHtml()}
        </div>

        <!-- PANE 4: CUSTOMER PROFILE & CART -->
        <div class="w-full lg:w-64 xl:w-72 flex-shrink-0 bg-white rounded-2xl border border-slate-200/80 shadow-xs flex flex-col overflow-hidden" id="inbox-customer-details-pane">
          ${renderCustomerDetailsPaneHtml(conv)}
        </div>

      </div>

    </div>
  `;

  lucide.createIcons();
  scrollMessagesToBottom();
}

function renderConversationsListHtml() {
  const filtered = currentInboxConversations.filter(c => {
    if (activeInboxTab === 'UNASSIGNED' && (c.status || 'OPEN') !== 'OPEN') return false;
    if (activeInboxTab === 'MY_CHATS' && !(c.unread_count > 0)) return false;
    if (activeInboxTab === 'TEAM' && !(c.badges || []).some(b => /B2B|VIP|Hamper/i.test(b))) return false;
    if (!inboxSearchQuery) return true;
    const q = inboxSearchQuery.toLowerCase();
    return c.contact_name.toLowerCase().includes(q) || c.contact_phone.includes(q) || c.last_message_preview.toLowerCase().includes(q);
  });

  return filtered.map(c => {
    const isSelected = c.id === currentWaConversationId;
    return `
      <div onclick="selectInboxConversation('${c.id}')" data-id="${c.id}"
           class="inbox-item-row p-3 flex items-start space-x-2.5 cursor-pointer transition-all ${isSelected ? 'bg-purple-50/70 border-l-4 border-purple-600 shadow-xs' : 'hover:bg-slate-50'}">
        
        <div class="w-9 h-9 rounded-full ${c.avatarBg || 'bg-[#0B132B] text-amber-300'} font-bold flex items-center justify-center text-xs flex-shrink-0 shadow-xs">
          ${c.avatar || 'NB'}
        </div>

        <div class="flex-1 min-w-0">
          <div class="flex items-center justify-between">
            <span class="font-bold text-xs text-slate-900 truncate">${c.contact_name}</span>
            <span class="text-[10px] text-slate-400 font-mono">${c.last_message_at}</span>
          </div>

          <p class="text-[11px] text-slate-500 truncate mt-0.5 leading-snug">${c.last_message_preview}</p>

          <div class="flex items-center justify-between mt-1.5">
            <div class="flex flex-wrap items-center gap-1">
              ${(c.badges || []).map(b => `
                <span class="text-[9px] px-1.5 py-0.2 rounded-md font-semibold ${b.includes('Ghee') ? 'bg-amber-50 text-amber-800 border border-amber-200' : b.includes('Hamper') || b.includes('B2B') ? 'bg-purple-50 text-purple-700 border border-purple-200' : b.includes('Oil') ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-slate-100 text-slate-600'}">
                  ${b}
                </span>
              `).join('')}
            </div>

            ${c.unread_count > 0 ? `
              <span class="w-4 h-4 rounded-full bg-purple-600 text-white text-[9px] font-bold flex items-center justify-center flex-shrink-0">
                ${c.unread_count}
              </span>
            ` : ''}
          </div>
        </div>

      </div>
    `;
  }).join('');
}

function renderMessageStatusHtml(m) {
  if (m.direction !== 'OUTBOUND') return '';
  const st = (m.status || 'SENT').toUpperCase();
  if (st === 'FAILED') {
    const err = (m.error_message || 'Delivery failed to WhatsApp carrier').replace(/"/g, '&quot;');
    return `
      <span class="inline-flex items-center space-x-0.5 text-rose-500 font-bold cursor-pointer" onclick="showToast('${err.replace(/'/g, "\\'")}', 'error')" title="${err}">
        <i data-lucide="alert-circle" class="w-3 h-3 text-rose-500"></i>
        <span class="text-[9px] text-rose-600 font-semibold underline decoration-dotted">Failed</span>
      </span>
    `;
  }
  if (st === 'PENDING' || st === 'QUEUED') {
    return `<span class="text-slate-400 font-mono text-[9px]" title="Sending to WhatsApp...">🕒</span>`;
  }
  if (st === 'SENT') {
    return `<span class="text-slate-400 font-bold text-[10px]" title="Dispatched to WhatsApp API">✓</span>`;
  }
  if (st === 'DELIVERED') {
    return `<span class="text-slate-500 font-bold text-[10px]" title="Delivered to customer phone">✓✓</span>`;
  }
  if (st === 'READ') {
    return `<span class="text-blue-500 font-bold text-[10px]" title="Read by customer">✓✓</span>`;
  }
  return `<span class="text-slate-400 font-bold text-[10px]">✓</span>`;
}

function renderActiveChatPaneHtml(conv) {
  if (!conv) return '<div class="p-8 text-center text-xs text-slate-400">Select a conversation</div>';

  const messages = conv.messages || [];

  return `
    <!-- Pane Header -->
    <div class="h-14 px-3.5 border-b border-slate-100 flex items-center justify-between bg-white flex-shrink-0">
      <div class="flex items-center space-x-2.5">
        <div class="w-8 h-8 rounded-full ${conv.avatarBg || 'bg-[#0B132B] text-amber-300'} font-bold flex items-center justify-center text-xs shadow-xs">
          ${conv.avatar || 'NB'}
        </div>
        <div>
          <div class="flex items-center space-x-1.5">
            <span class="font-bold text-xs text-slate-900">${conv.contact_name}</span>
            <span class="text-[10px] font-mono text-slate-400">${conv.contact_phone}</span>
          </div>
          <div class="flex items-center space-x-1 text-[10px]">
            <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
            <span class="text-emerald-700 font-medium">Online</span>
            <span class="text-slate-300">•</span>
            <span class="px-1.5 py-0.2 bg-emerald-50 text-emerald-700 rounded text-[9px] font-semibold">Ghee Buyer</span>
            <span class="px-1.5 py-0.2 bg-purple-50 text-purple-700 rounded text-[9px] font-semibold">Repeat Customer</span>
          </div>
        </div>
      </div>

      <div class="flex items-center space-x-1.5 text-slate-500">
        <button onclick="showToast('Initiating voice call to ' + '${conv.contact_name}', 'info')" class="p-1.5 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors">
          <i data-lucide="phone" class="w-3.5 h-3.5"></i>
        </button>
        <button onclick="showToast('Video call request sent via WhatsApp', 'info')" class="p-1.5 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors">
          <i data-lucide="video" class="w-3.5 h-3.5"></i>
        </button>
        <div class="relative inline-block">
          <select onchange="showToast('Assigned to: ' + this.value, 'success')" class="text-[11px] font-bold px-2 py-1 rounded-lg bg-purple-600 text-white border-none cursor-pointer focus:outline-none">
            <option>Assign to Me ⌵</option>
            <option>Ananya Reddy (Store Manager)</option>
            <option>Deepak (Counter Staff)</option>
            <option>AI Assistant (Auto)</option>
          </select>
        </div>
      </div>
    </div>

    <!-- Chat Messages Timeline -->
    <div class="flex-1 p-3.5 overflow-y-auto space-y-3 bg-[#EFEAE2]/30" id="inbox-messages-timeline">
      
      <!-- Date Separator -->
      <div class="text-center my-1">
        <span class="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-white/80 text-slate-500 shadow-xs border border-slate-200/60">
          Today
        </span>
      </div>

      ${messages.map(m => {
        const isCustomer = m.sender_type === 'CUSTOMER' || m.direction === 'INBOUND';

        if (isCustomer) {
          return `
            <div class="flex justify-start">
              <div class="bg-white text-slate-900 p-3 rounded-2xl rounded-tl-none shadow-xs max-w-[85%] text-xs space-y-1 border border-slate-100">
                <p class="leading-relaxed">${m.content}</p>
                <div class="text-[9px] text-slate-400 text-right font-mono">${m.created_at || '11:12 AM'}</div>
              </div>
            </div>
          `;
        }

        // Outbound Message with optional Product Card / Cart Card
        return `
          <div class="flex justify-end">
            <div class="max-w-[88%] space-y-2">
              
              <div class="bg-[#D9FDD3] text-slate-900 p-3 rounded-2xl rounded-tr-none shadow-xs text-xs space-y-1">
                <p class="leading-relaxed whitespace-pre-line">${m.content}</p>
                
                ${m.product_card ? `
                  <!-- WhatsApp Product Card -->
                  <div class="mt-2 bg-white rounded-xl overflow-hidden border border-emerald-200 shadow-xs">
                    <div class="relative h-32 bg-amber-50 overflow-hidden flex items-center justify-center">
                      <img src="${m.product_card.image}" alt="${m.product_card.title}" class="w-full h-full object-cover">
                      <span class="absolute top-2 left-2 px-2 py-0.5 rounded-full text-[9px] font-bold bg-amber-500 text-white shadow-xs">
                        Pure Bilona A2
                      </span>
                    </div>
                    <div class="p-2.5 space-y-2">
                      <div>
                        <div class="font-bold text-slate-900 text-xs">${m.product_card.title}</div>
                        <div class="text-[10px] text-slate-500 leading-snug">${m.product_card.subtitle}</div>
                      </div>
                      <div class="text-xs font-bold text-slate-900 font-mono">${m.product_card.price}</div>
                      
                      <!-- Variant Selector Pills -->
                      <div class="flex items-center space-x-1.5 pt-1">
                        ${m.product_card.variants.map(v => `
                          <button onclick="selectVariantAndToast('${v.label}', '${v.price}')" class="px-2 py-1 rounded-md text-[10px] font-semibold border ${v.selected ? 'bg-purple-600 text-white border-purple-600' : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'}">
                            ${v.label} ${v.price}
                          </button>
                        `).join('')}
                      </div>

                      <div class="flex items-center space-x-2 pt-1">
                        <button onclick="addProductToLiveCart('prod_ghee_1kg')" class="flex-1 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs flex items-center justify-center space-x-1 shadow-xs transition-colors">
                          <i data-lucide="shopping-bag" class="w-3.5 h-3.5"></i>
                          <span>Add to Cart</span>
                        </button>
                        <button onclick="showToast('Viewing Bilona A2 Ghee nutrition & test certificates', 'info')" class="px-2.5 py-1.5 rounded-lg border border-slate-200 text-slate-700 font-bold text-xs hover:bg-slate-50 transition-colors">
                          <span>View Details ↗</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ` : ''}

                ${m.cart_card ? `
                  <!-- WhatsApp Cart Summary Card -->
                  <div class="mt-2 bg-white rounded-xl p-2.5 border border-emerald-200 shadow-xs space-y-2">
                    <div class="flex items-center space-x-2">
                      <div class="w-10 h-10 rounded-lg bg-amber-50 overflow-hidden flex-shrink-0">
                        <img src="${m.cart_card.image}" alt="cart item" class="w-full h-full object-cover">
                      </div>
                      <div class="flex-1 min-w-0">
                        <div class="text-[10px] text-slate-400 font-semibold uppercase">Your Cart (${m.cart_card.itemsCount} item)</div>
                        <div class="text-xs font-bold text-slate-900 truncate">${m.cart_card.itemName}</div>
                      </div>
                      <div class="font-bold text-xs text-slate-900 font-mono">${m.cart_card.total}</div>
                    </div>

                    <div class="pt-1 border-t border-slate-100 flex items-center justify-between text-xs">
                      <span class="text-slate-500 font-medium">Total Amount</span>
                      <span class="font-bold text-slate-900 font-mono">${m.cart_card.total}</span>
                    </div>

                    <button onclick="handleInboxPosOrder()" class="w-full py-2 rounded-lg bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs flex items-center justify-center space-x-1.5 shadow-sm transition-all">
                      <i data-lucide="lock" class="w-3 h-3"></i>
                      <span>Proceed to Secure Checkout</span>
                    </button>
                  </div>
                ` : ''}

                <div class="text-[9px] text-slate-500 text-right font-mono flex items-center justify-end space-x-1 pt-0.5">
                  <span>${m.created_at || '11:18 AM'}</span>
                  ${renderMessageStatusHtml(m)}
                </div>
              </div>

            </div>
          </div>
        `;
      }).join('')}
    </div>

    <!-- Message Composer -->
    <div class="p-2.5 border-t border-slate-100 bg-white space-y-2">
      <!-- Quick Shortcuts Bar -->
      <div class="flex items-center space-x-1.5 px-0.5 text-[11px] font-semibold text-slate-500 overflow-x-auto pb-0.5">
        <button type="button" onclick="setCataloguePaneMode('QUICK_REPLIES')" class="px-2 py-0.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 flex items-center space-x-1 text-slate-700 whitespace-nowrap">
          <span>Quick Replies ⌵</span>
        </button>
        <button type="button" onclick="setCataloguePaneMode('TEMPLATES')" class="px-2 py-0.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 flex items-center space-x-1 text-slate-700 whitespace-nowrap">
          <span>Templates ⌵</span>
        </button>
        <button type="button" onclick="setCataloguePaneMode('PRODUCTS')" class="px-2 py-0.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 flex items-center space-x-1 text-purple-700 whitespace-nowrap">
          <i data-lucide="shopping-bag" class="w-3 h-3 text-purple-600"></i>
          <span>Products</span>
        </button>
        <button type="button" onclick="openOrderTrackerModal()" class="px-2 py-0.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 flex items-center space-x-1 text-emerald-700 whitespace-nowrap">
          <i data-lucide="truck" class="w-3 h-3 text-emerald-600"></i>
          <span>Orders</span>
        </button>
      </div>

      <form onsubmit="handleSendInboxMessage(event)" class="flex items-center space-x-1.5">
        <button type="button" onclick="showToast('Attachments menu opened', 'info')" class="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg">
          <i data-lucide="plus" class="w-4 h-4"></i>
        </button>
        <button type="button" onclick="showToast('Emoji picker', 'info')" class="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg">
          <i data-lucide="smile" class="w-4 h-4"></i>
        </button>
        <button type="button" onclick="showToast('File picker', 'info')" class="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg">
          <i data-lucide="paperclip" class="w-4 h-4"></i>
        </button>

        <input type="text" id="inbox-msg-input" placeholder="Type a message..." autocomplete="off"
               class="flex-1 px-3 py-1.5 rounded-xl border border-slate-200 text-xs bg-slate-50 focus:outline-none focus:border-purple-600">

        <button type="button" onclick="showToast('Voice message recording...', 'info')" class="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg">
          <i data-lucide="mic" class="w-4 h-4"></i>
        </button>

        <button type="submit" class="w-8 h-8 rounded-xl bg-purple-600 hover:bg-purple-700 text-white flex items-center justify-center shadow-xs transition-all flex-shrink-0">
          <i data-lucide="send" class="w-3.5 h-3.5"></i>
        </button>
      </form>
    </div>
  `;
}

function setCataloguePaneMode(mode) {
  activeCataloguePaneMode = mode;
  const pane = document.getElementById('inbox-catalogue-pane');
  if (pane) {
    pane.innerHTML = renderCataloguePaneHtml();
    if (window.lucide) lucide.createIcons();
  }
}

function insertTextIntoInboxComposer(text) {
  const input = document.getElementById('inbox-msg-input');
  if (input) {
    input.value = text;
    input.focus();
    showToast('Inserted into message box', 'info');
  }
}

function renderCataloguePaneHtml() {
  const filteredProducts = nastroBluCatalogueItems.filter(p => {
    if (activeCatTab !== 'ALL' && p.category.toUpperCase() !== activeCatTab.toUpperCase()) return false;
    if (catSearchQuery) {
      const q = catSearchQuery.toLowerCase();
      return p.title.toLowerCase().includes(q) || p.subtitle.toLowerCase().includes(q);
    }
    return true;
  });

  const tabsHeaderHtml = `
    <div class="p-3 border-b border-slate-100 space-y-2.5">
      <div class="flex items-center space-x-3 text-[11px] font-semibold border-b border-slate-100 pb-1.5 overflow-x-auto">
        <button onclick="setCataloguePaneMode('PRODUCTS')" class="pb-1 whitespace-nowrap ${activeCataloguePaneMode === 'PRODUCTS' ? 'text-purple-600 font-bold border-b-2 border-purple-600' : 'text-slate-400 hover:text-slate-600'}">Products</button>
        <button onclick="setCataloguePaneMode('TEMPLATES')" class="pb-1 whitespace-nowrap ${activeCataloguePaneMode === 'TEMPLATES' ? 'text-purple-600 font-bold border-b-2 border-purple-600' : 'text-slate-400 hover:text-slate-600'}">Templates</button>
        <button onclick="setCataloguePaneMode('QUICK_REPLIES')" class="pb-1 whitespace-nowrap ${activeCataloguePaneMode === 'QUICK_REPLIES' ? 'text-purple-600 font-bold border-b-2 border-purple-600' : 'text-slate-400 hover:text-slate-600'}">Quick Replies</button>
      </div>
  `;

  if (activeCataloguePaneMode === 'QUICK_REPLIES') {
    return `
      ${tabsHeaderHtml}
        <h3 class="font-bold text-xs text-slate-900">Quick Replies</h3>
      </div>
      <div class="flex-1 overflow-y-auto p-2.5 space-y-2">
        ${waQuickRepliesPresets.map((qr, i) => `
          <div onclick="insertTextIntoInboxComposer(waQuickRepliesPresets[${i}].text)" class="p-2.5 rounded-xl border border-slate-200 hover:border-purple-400 cursor-pointer bg-slate-50/70 hover:bg-purple-50/40 space-y-1">
            <div class="font-bold text-[11px] text-slate-900">${qr.title}</div>
            <div class="text-[10px] text-slate-500 line-clamp-2">${qr.text}</div>
          </div>
        `).join('')}
      </div>
    `;
  }

  if (activeCataloguePaneMode === 'TEMPLATES') {
    const tList = (typeof waTemplatesCache !== 'undefined' && waTemplatesCache.length > 0)
      ? waTemplatesCache
      : [{ name: 'order_confirmation', body_text: 'Namaste {{customer_name}}! We received your Nastro Blu order #{{order_number}}.' }, { name: 'bilona_ghee_refill', body_text: 'Namaste {{customer_name}}! Ready for your monthly Bilona A2 Desi Cow Ghee refill?' }];
    return `
      ${tabsHeaderHtml}
        <h3 class="font-bold text-xs text-slate-900">Approved Templates (${tList.length})</h3>
      </div>
      <div class="flex-1 overflow-y-auto p-2.5 space-y-2">
        ${tList.map(t => `
          <div onclick="insertTextIntoInboxComposer('${String(t.body_text || t.name || '').replace(/'/g, "\\'").replace(/\n/g, ' ')}')" class="p-2.5 rounded-xl border border-slate-200 hover:border-purple-400 cursor-pointer bg-white space-y-1">
            <div class="flex items-center justify-between">
              <span class="font-bold text-[11px] text-slate-900 truncate">${t.name}</span>
              <span class="text-[9px] text-emerald-700 font-bold">USE</span>
            </div>
            <div class="text-[10px] text-slate-500 line-clamp-2">${t.body_text || ''}</div>
          </div>
        `).join('')}
      </div>
    `;
  }

  return `
    ${tabsHeaderHtml}

      <div class="flex items-center justify-between">
        <h3 class="font-bold text-xs text-slate-900 tracking-tight">Nastro Blu Catalogue</h3>
        <span class="text-[10px] text-purple-700 font-bold bg-purple-50 px-1.5 py-0.5 rounded">${nastroBluCatalogueItems.length} items</span>
      </div>

      <!-- Search products -->
      <div class="relative">
        <i data-lucide="search" class="w-3 h-3 text-slate-400 absolute left-2.5 top-2.5"></i>
        <input type="text" value="${catSearchQuery}" oninput="handleCatSearch(this.value)" placeholder="Search products..."
               class="w-full pl-7 pr-3 py-1.5 rounded-lg border border-slate-200 text-[11px] bg-slate-50 focus:outline-none focus:border-purple-600">
      </div>

      <!-- Category Filter Chips -->
      <div class="flex items-center space-x-1.5 overflow-x-auto pb-1 text-[10px]">
        <button onclick="setCatTab('ALL')" class="px-2 py-0.5 rounded-full font-semibold transition-colors ${activeCatTab === 'ALL' ? 'bg-purple-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}">All</button>
        <button onclick="setCatTab('GHEE')" class="px-2 py-0.5 rounded-full font-semibold transition-colors ${activeCatTab === 'GHEE' ? 'bg-purple-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}">Ghee</button>
        <button onclick="setCatTab('OILS')" class="px-2 py-0.5 rounded-full font-semibold transition-colors ${activeCatTab === 'OILS' ? 'bg-purple-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}">Oils</button>
        <button onclick="setCatTab('HONEY')" class="px-2 py-0.5 rounded-full font-semibold transition-colors ${activeCatTab === 'HONEY' ? 'bg-purple-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}">Honey</button>
        <button onclick="setCatTab('SWEETS')" class="px-2 py-0.5 rounded-full font-semibold transition-colors ${activeCatTab === 'SWEETS' ? 'bg-purple-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}">Sweets</button>
        <button onclick="setCatTab('HAMPERS')" class="px-2 py-0.5 rounded-full font-semibold transition-colors ${activeCatTab === 'HAMPERS' ? 'bg-purple-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}">Hampers</button>
      </div>
    </div>

    <!-- Product Cards List -->
    <div class="flex-1 overflow-y-auto p-2.5 space-y-2">
      ${filteredProducts.map(p => `
        <div class="p-2 rounded-xl border border-slate-200/80 hover:border-purple-300 hover:shadow-xs transition-all bg-white flex items-center space-x-2.5">
          <div class="w-12 h-12 rounded-lg bg-amber-50 overflow-hidden flex-shrink-0 border border-slate-100">
            <img src="${p.image}" alt="${p.title}" class="w-full h-full object-cover">
          </div>
          
          <div class="flex-1 min-w-0">
            <div class="font-bold text-xs text-slate-900 truncate">${p.title}</div>
            <div class="text-[10px] text-slate-400 truncate">${p.subtitle}</div>
            <div class="flex items-center justify-between mt-1">
              <span class="font-mono font-bold text-xs text-slate-900">₹${p.price.toLocaleString()} <span class="text-[10px] text-slate-400 font-sans font-normal">/ ${p.unit}</span></span>
              <button onclick="handleCatalogueItemAction('${p.id}')" class="px-2.5 py-0.5 rounded-md ${p.actionText === 'Enquire' ? 'bg-purple-50 text-purple-700 border border-purple-200 hover:bg-purple-100' : 'bg-purple-600 hover:bg-purple-700 text-white'} text-[10px] font-bold transition-colors">
                ${p.actionText}
              </button>
            </div>
          </div>
        </div>
      `).join('')}
    </div>

    <!-- Footer View Full Catalogue Link -->
    <div class="p-2.5 border-t border-slate-100 bg-slate-50 text-center">
      <button onclick="switchView('products')" class="text-xs font-bold text-purple-700 hover:text-purple-800 flex items-center justify-center space-x-1 mx-auto">
        <span>View Full Catalogue ↗</span>
      </button>
    </div>
  `;
}

function renderCustomerDetailsPaneHtml(conv) {
  if (!conv) return '<div class="p-4 text-center text-xs text-slate-400">No customer selected</div>';

  const cartTotal = liveChatCart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  return `
    <!-- Pane Tabs -->
    <div class="p-2.5 border-b border-slate-100 bg-white">
      <div class="flex items-center space-x-3 text-xs font-semibold overflow-x-auto">
        <button onclick="setCustTab('CUSTOMER')" class="pb-1 ${activeCustTab === 'CUSTOMER' ? 'text-purple-600 font-bold border-b-2 border-purple-600' : 'text-slate-400 hover:text-slate-600'}">
          Customer
        </button>
        <button onclick="setCustTab('ORDERS')" class="pb-1 ${activeCustTab === 'ORDERS' ? 'text-purple-600 font-bold border-b-2 border-purple-600' : 'text-slate-400 hover:text-slate-600'}">
          Orders (${conv.total_orders || 5})
        </button>
        <button onclick="setCustTab('CART')" class="pb-1 ${activeCustTab === 'CART' ? 'text-purple-600 font-bold border-b-2 border-purple-600' : 'text-slate-400 hover:text-slate-600'}">
          🛒 Cart (${liveChatCart.length})
        </button>
        <button onclick="setCustTab('NOTES')" class="pb-1 ${activeCustTab === 'NOTES' ? 'text-purple-600 font-bold border-b-2 border-purple-600' : 'text-slate-400 hover:text-slate-600'}">
          Notes
        </button>
      </div>
    </div>

    <!-- Pane Content (Scrollable) -->
    <div class="flex-1 overflow-y-auto p-3 space-y-4">
      
      <!-- Customer Card -->
      <div class="flex items-start justify-between">
        <div class="flex items-center space-x-2.5">
          <div class="w-10 h-10 rounded-full ${conv.avatarBg || 'bg-emerald-100 text-emerald-800'} font-bold flex items-center justify-center text-xs shadow-xs">
            ${conv.avatar || 'AS'}
          </div>
          <div>
            <div class="flex items-center space-x-1.5">
              <span class="font-bold text-xs text-slate-900">${conv.contact_name}</span>
              <span class="text-[9px] px-1.5 py-0.2 rounded-full font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                + Repeat Customer
              </span>
            </div>
            <div class="text-[11px] text-slate-400 font-mono">${conv.contact_phone}</div>
          </div>
        </div>

        <button onclick="openEditChatCustomerModal()" title="Edit customer profile" class="p-1 text-slate-400 hover:text-slate-600">
          <i data-lucide="edit-3" class="w-3.5 h-3.5"></i>
        </button>
      </div>

      <!-- Stats Grid -->
      <div class="space-y-1.5 text-[11px] pt-1">
        <div class="flex items-center justify-between text-slate-600">
          <span class="text-slate-400 flex items-center space-x-1">
            <i data-lucide="calendar" class="w-3 h-3 text-slate-400"></i>
            <span>Customer Since</span>
          </span>
          <span class="font-bold text-slate-800">${conv.since || 'Mar 2024'}</span>
        </div>
        <div class="flex items-center justify-between text-slate-600">
          <span class="text-slate-400 flex items-center space-x-1">
            <i data-lucide="shopping-bag" class="w-3 h-3 text-slate-400"></i>
            <span>Total Orders</span>
          </span>
          <span class="font-bold text-slate-800 font-mono">${conv.total_orders || 5}</span>
        </div>
        <div class="flex items-center justify-between text-slate-600">
          <span class="text-slate-400 flex items-center space-x-1">
            <i data-lucide="wallet" class="w-3 h-3 text-slate-400"></i>
            <span>Total Spend</span>
          </span>
          <span class="font-bold text-emerald-700 font-mono">₹${(conv.total_spent || 8940).toLocaleString()}</span>
        </div>
        <div class="flex items-center justify-between text-slate-600">
          <span class="text-slate-400 flex items-center space-x-1">
            <i data-lucide="heart" class="w-3 h-3 text-slate-400"></i>
            <span>Preferred Categories</span>
          </span>
          <div class="flex items-center space-x-1">
            ${(conv.preferred_categories || ['Ghee', 'Honey']).map(c => `
              <span class="text-[9px] px-1.5 py-0.2 bg-slate-100 rounded text-slate-700 font-medium">${c}</span>
            `).join('')}
          </div>
        </div>
      </div>

      <!-- WhatsApp Marketing Consent Toggle -->
      <div class="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between">
        <div class="flex items-center space-x-1.5 text-xs">
          <i data-lucide="check-circle" class="w-3.5 h-3.5 text-emerald-600"></i>
          <span class="font-semibold text-slate-800">WhatsApp Marketing Consent</span>
        </div>
        <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
          Opted In
        </span>
      </div>

      <!-- SECTION: CURRENT CART -->
      <div class="space-y-2 pt-1 border-t border-slate-100">
        <div class="flex items-center justify-between">
          <span class="font-bold text-xs text-slate-900">Current Cart (${liveChatCart.length} Item)</span>
          <button onclick="clearLiveCart()" class="text-[10px] text-slate-400 hover:text-rose-600">Clear</button>
        </div>

        ${liveChatCart.map((item, idx) => `
          <div class="p-2 rounded-xl bg-slate-50 border border-slate-200/70 space-y-1.5">
            <div class="flex items-center space-x-2">
              <div class="w-9 h-9 rounded-lg bg-amber-50 overflow-hidden flex-shrink-0">
                <img src="${item.image}" alt="${item.title}" class="w-full h-full object-cover">
              </div>
              <div class="flex-1 min-w-0">
                <div class="font-bold text-[11px] text-slate-900 truncate">${item.title}</div>
                <div class="text-[10px] text-slate-400 font-mono">${item.variant} • ₹${item.price.toLocaleString()}</div>
              </div>
              <div class="flex items-center space-x-1">
                <button onclick="updateCartItemQty(${idx}, -1)" class="w-5 h-5 rounded bg-white border border-slate-200 text-slate-600 font-bold flex items-center justify-center text-xs hover:bg-slate-100">-</button>
                <span class="text-xs font-mono font-bold px-1">${item.quantity}</span>
                <button onclick="updateCartItemQty(${idx}, 1)" class="w-5 h-5 rounded bg-white border border-slate-200 text-slate-600 font-bold flex items-center justify-center text-xs hover:bg-slate-100">+</button>
                <button onclick="removeCartItem(${idx})" class="p-1 text-slate-400 hover:text-rose-600"><i data-lucide="trash-2" class="w-3 h-3"></i></button>
              </div>
            </div>
          </div>
        `).join('')}

        <!-- Subtotal / Delivery / Total -->
        <div class="p-2.5 rounded-xl bg-slate-50 space-y-1 text-[11px]">
          <div class="flex justify-between text-slate-500">
            <span>Subtotal</span>
            <span class="font-mono font-bold text-slate-800">₹${cartTotal.toLocaleString()}</span>
          </div>
          <div class="flex justify-between text-slate-500">
            <span>Delivery (Hyderabad)</span>
            <span class="font-semibold text-emerald-600">Free</span>
          </div>
          <div class="flex justify-between text-slate-900 font-bold pt-1 border-t border-slate-200 text-xs">
            <span>Total</span>
            <span class="font-mono text-purple-700">₹${cartTotal.toLocaleString()}</span>
          </div>
        </div>

        <!-- Checkout Buttons -->
        <div class="space-y-1.5 pt-1">
          <button onclick="handleInboxPosOrder()" class="w-full py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs flex items-center justify-center space-x-1.5 shadow-sm transition-all">
            <i data-lucide="lock" class="w-3.5 h-3.5"></i>
            <span>Proceed to Checkout</span>
          </button>
          <button onclick="sendPaymentLinkToChat()" class="w-full py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs flex items-center justify-center space-x-1.5 transition-all shadow-xs">
            <i data-lucide="smartphone" class="w-3.5 h-3.5 text-purple-600"></i>
            <span>Send Payment Link</span>
          </button>
        </div>
      </div>

      <!-- SECTION: ORDER TRACKING -->
      <div class="p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
        <div class="flex items-center justify-between text-xs">
          <div class="flex items-center space-x-1.5 font-bold text-slate-900">
            <i data-lucide="package" class="w-3.5 h-3.5 text-purple-600"></i>
            <span>Order Tracking</span>
          </div>
          <span class="px-2 py-0.2 rounded-full text-[9px] font-bold bg-emerald-100 text-emerald-800">
            Delivered
          </span>
        </div>

        <div class="text-[11px] text-slate-600">
          <div class="font-bold text-slate-800">Last Order: #NB48219</div>
          <div class="text-[10px] text-slate-500">2 kg Ghee, 1 L Groundnut Oil</div>
          <div class="text-[10px] text-slate-400">Delivered on 25 Nov, 2026</div>
        </div>

        <button onclick="openOrderTrackerModal()" class="w-full py-1 rounded-lg bg-white border border-slate-200 text-[10px] font-bold text-slate-700 hover:bg-slate-100 transition-colors flex items-center justify-center space-x-1">
          <span>View Tracking Timeline →</span>
        </button>
      </div>

      <!-- SECTION: CORPORATE HAMPER ENQUIRY -->
      <div class="p-3 rounded-xl bg-purple-50/60 border border-purple-200/70 space-y-2">
        <div class="flex items-center space-x-2">
          <div class="w-8 h-8 rounded-lg bg-white overflow-hidden flex-shrink-0 border border-purple-200">
            <img src="/assets/brand/Bulk%20order.jpg" alt="hamper" class="w-full h-full object-cover">
          </div>
          <div class="flex-1 min-w-0">
            <div class="font-bold text-xs text-purple-900">Corporate Hamper Enquiry</div>
            <div class="text-[10px] text-purple-700 leading-tight">Need bulk gifting for your team or clients?</div>
          </div>
        </div>

        <div class="flex items-center space-x-1.5 pt-1">
          <button onclick="switchView('corporate-gifting')" class="flex-1 py-1 rounded-lg bg-purple-600 hover:bg-purple-700 text-white font-bold text-[10px] shadow-xs transition-colors">
            Create Enquiry
          </button>
          <button onclick="switchView('corporate-gifting')" class="px-2 py-1 rounded-lg bg-white border border-purple-200 text-purple-700 font-bold text-[10px] hover:bg-purple-100 transition-colors">
            Past (2)
          </button>
        </div>
      </div>

    </div>
  `;
}

// --------------------------------------------------------------------------
// EVENT HANDLERS & HELPERS
// --------------------------------------------------------------------------
function setInboxTab(tab) {
  activeInboxTab = tab;
  loadWaInboxView();
}

function setCatTab(tab) {
  activeCatTab = tab;
  const pane = document.getElementById('inbox-catalogue-pane');
  if (pane) {
    pane.innerHTML = renderCataloguePaneHtml();
    lucide.createIcons();
  }
}

function setCustTab(tab) {
  activeCustTab = tab;
  const pane = document.getElementById('inbox-customer-details-pane');
  if (pane) {
    pane.innerHTML = renderCustomerDetailsPaneHtml(currentConversationData);
    lucide.createIcons();
  }
}

function handleInboxSearch(val) {
  inboxSearchQuery = val;
  const listEl = document.getElementById('inbox-conv-list');
  if (listEl) {
    listEl.innerHTML = renderConversationsListHtml();
    lucide.createIcons();
  }
}

function handleCatSearch(val) {
  catSearchQuery = val;
  const pane = document.getElementById('inbox-catalogue-pane');
  if (pane) {
    pane.innerHTML = renderCataloguePaneHtml();
    lucide.createIcons();
  }
}

function selectInboxConversation(id) {
  currentWaConversationId = id;
  currentConversationData = currentInboxConversations.find(c => c.id === id) || currentInboxConversations[0];
  
  const chatPane = document.getElementById('inbox-chat-pane');
  const detailsPane = document.getElementById('inbox-customer-details-pane');
  if (chatPane) chatPane.innerHTML = renderActiveChatPaneHtml(currentConversationData);
  if (detailsPane) detailsPane.innerHTML = renderCustomerDetailsPaneHtml(currentConversationData);

  document.querySelectorAll('.inbox-item-row').forEach(row => {
    if (row.getAttribute('data-id') === id) {
      row.className = 'inbox-item-row p-3 flex items-start space-x-2.5 cursor-pointer transition-all bg-purple-50/70 border-l-4 border-purple-600 shadow-xs';
    } else {
      row.className = 'inbox-item-row p-3 flex items-start space-x-2.5 cursor-pointer transition-all hover:bg-slate-50';
    }
  });

  lucide.createIcons();
  scrollMessagesToBottom();
}

function handleCatalogueItemAction(prodId) {
  const prod = nastroBluCatalogueItems.find(p => p.id === prodId);
  if (!prod) return;

  if (prod.actionText === 'Enquire') {
    switchView('corporate-gifting');
    showToast('Corporate Hamper Enquiry form opened', 'info');
    return;
  }

  addProductToLiveCart(prodId);
}

function addProductToLiveCart(prodId) {
  const prod = nastroBluCatalogueItems.find(p => p.id === prodId);
  if (!prod) return;

  const existing = liveChatCart.find(i => i.id === prodId);
  if (existing) {
    existing.quantity += 1;
  } else {
    liveChatCart.push({
      id: prod.id,
      title: prod.title,
      variant: prod.unit,
      price: prod.price,
      quantity: 1,
      image: prod.image
    });
  }

  showToast(`Added ${prod.title} to current cart`, 'success');

  // Re-render Customer Pane
  const custPane = document.getElementById('inbox-customer-details-pane');
  if (custPane) {
    custPane.innerHTML = renderCustomerDetailsPaneHtml(currentConversationData);
    lucide.createIcons();
  }
}

function updateCartItemQty(idx, change) {
  if (!liveChatCart[idx]) return;
  liveChatCart[idx].quantity += change;
  if (liveChatCart[idx].quantity <= 0) {
    liveChatCart.splice(idx, 1);
  }
  const custPane = document.getElementById('inbox-customer-details-pane');
  if (custPane) {
    custPane.innerHTML = renderCustomerDetailsPaneHtml(currentConversationData);
    lucide.createIcons();
  }
}

function removeCartItem(idx) {
  liveChatCart.splice(idx, 1);
  const custPane = document.getElementById('inbox-customer-details-pane');
  if (custPane) {
    custPane.innerHTML = renderCustomerDetailsPaneHtml(currentConversationData);
    lucide.createIcons();
  }
}

function clearLiveCart() {
  liveChatCart = [];
  const custPane = document.getElementById('inbox-customer-details-pane');
  if (custPane) {
    custPane.innerHTML = renderCustomerDetailsPaneHtml(currentConversationData);
    lucide.createIcons();
  }
}

function selectVariantAndToast(label, price) {
  showToast(`Selected variant: ${label} (${price})`, 'info');
}

async function dispatchInboxMessage({ content, message_type = 'TEXT', extraProps = {}, successToast = 'Message dispatched to WhatsApp API' }) {
  if (!currentConversationData || !content) return;

  const now = new Date();
  const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const tempId = 'temp_' + Date.now();

  const optimisticMsg = {
    id: tempId,
    sender_type: 'AGENT',
    direction: 'OUTBOUND',
    status: 'PENDING',
    content,
    created_at: timeStr,
    ...extraProps
  };

  if (!currentConversationData.messages) currentConversationData.messages = [];
  currentConversationData.messages.push(optimisticMsg);

  const chatPane = document.getElementById('inbox-chat-pane');
  if (chatPane) {
    chatPane.innerHTML = renderActiveChatPaneHtml(currentConversationData);
    if (window.lucide) lucide.createIcons();
    scrollMessagesToBottom();
  }

  try {
    const res = await api('/api/v1/crm/whatsapp-suite/inbox/send-message', {
      method: 'POST',
      body: JSON.stringify({
        conversationId: currentConversationData.id,
        conversation_id: currentConversationData.id,
        content,
        message_type
      })
    });

    const targetMsg = currentConversationData.messages.find(m => m.id === tempId);
    if (res && res.message && targetMsg) {
      targetMsg.id = res.message.id;
      targetMsg.status = res.message.status;
      targetMsg.external_wamid = res.message.external_wamid;
      targetMsg.error_code = res.message.error_code;
      targetMsg.error_message = res.message.error_message;

      if (res.message.status === 'FAILED') {
        showToast(res.message.error_message || 'WhatsApp message failed to deliver', 'error');
      } else {
        showToast(successToast, 'success');
      }
    }
  } catch (err) {
    const targetMsg = currentConversationData.messages.find(m => m.id === tempId);
    if (targetMsg) {
      targetMsg.status = 'FAILED';
      targetMsg.error_message = err.message;
    }
    showToast('Failed to send WhatsApp message: ' + err.message, 'error');
  }

  if (chatPane) {
    chatPane.innerHTML = renderActiveChatPaneHtml(currentConversationData);
    if (window.lucide) lucide.createIcons();
    scrollMessagesToBottom();
  }
}

async function sendCatalogueToActiveChat() {
  if (!currentConversationData) return;
  const catalogueLines = nastroBluCatalogueItems
    .slice(0, 4)
    .map(p => `• ${p.title} (${p.unit}) — ₹${p.price.toLocaleString('en-IN')}`)
    .join('\n');

  await dispatchInboxMessage({
    content: `Namaste! Here is our Nastro Blu Naturally Grown store catalogue:\n\n${catalogueLines}\n\nShop online: https://nastroblu.in/`,
    message_type: 'TEXT',
    extraProps: {
      product_card: {
        title: 'Bilona A2 Desi Cow Ghee',
        subtitle: 'Traditionally churned, rich in nutrition and taste.',
        price: '₹1,799 / 1 kg',
        image: '/assets/brand/Bilona%20A2%20Desi%20Cow%20Ghee.jpeg',
        variants: [
          { label: '500 g', price: '₹949' },
          { label: '1 kg', price: '₹1,799', selected: true },
          { label: '2 kg', price: '₹3,499' }
        ]
      }
    },
    successToast: 'Product catalogue sent to WhatsApp chat'
  });
}

async function sendPaymentLinkToChat() {
  if (!currentConversationData) return;
  if (!liveChatCart || liveChatCart.length === 0) {
    return showToast('Add at least 1 product to the cart before sending a payment link', 'error');
  }
  const total = liveChatCart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const summary = liveChatCart.map(i => `${i.title} x${i.quantity}`).join(', ');

  await dispatchInboxMessage({
    content: `Here is your Nastro Blu order summary (${summary}) for ₹${total.toLocaleString('en-IN')}.\nComplete payment via UPI or checkout at: https://nastroblu.in/`,
    message_type: 'TEXT',
    extraProps: {
      cart_card: {
        itemsCount: liveChatCart.length,
        itemName: liveChatCart[0] ? liveChatCart[0].title : 'Grocery Essentials',
        total: '₹' + total.toLocaleString('en-IN'),
        image: liveChatCart[0] ? liveChatCart[0].image : '/assets/brand/Bilona%20A2%20Desi%20Cow%20Ghee.jpeg'
      }
    },
    successToast: 'Order payment details sent to WhatsApp chat'
  });
}

async function handleSendInboxMessage(e) {
  e.preventDefault();
  const input = document.getElementById('inbox-msg-input');
  if (!input || !input.value.trim() || !currentConversationData) return;

  const text = input.value.trim();
  input.value = '';
  await dispatchInboxMessage({ content: text, message_type: 'TEXT' });
}

function openEditChatCustomerModal() {
  if (!currentConversationData) return;
  let modal = document.getElementById('chat-edit-customer-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'chat-edit-customer-modal';
    document.body.appendChild(modal);
  }
  modal.className = 'fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4';
  modal.innerHTML = `
    <div class="bg-white rounded-2xl w-full max-w-md p-6 border border-slate-200 shadow-2xl space-y-4">
      <div class="flex items-center justify-between pb-3 border-b border-slate-100">
        <h3 class="font-bold text-sm text-slate-900">Edit Customer Profile</h3>
        <button onclick="document.getElementById('chat-edit-customer-modal').remove()" class="p-1 text-slate-400 hover:text-slate-600">
          <i data-lucide="x" class="w-4 h-4"></i>
        </button>
      </div>
      <form onsubmit="submitEditChatCustomer(event)" class="space-y-3 text-xs">
        <div>
          <label class="block font-semibold text-slate-700 mb-1">Full Name *</label>
          <input type="text" id="chat-edit-name" required value="${(currentConversationData.contact_name || '').replace(/"/g, '&quot;')}" class="w-full px-3 py-2 rounded-lg border border-slate-200">
        </div>
        <div>
          <label class="block font-semibold text-slate-700 mb-1">Phone</label>
          <input type="text" id="chat-edit-phone" readonly value="${currentConversationData.contact_phone || ''}" class="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 font-mono text-slate-500">
        </div>
        <div>
          <label class="block font-semibold text-slate-700 mb-1">Email</label>
          <input type="email" id="chat-edit-email" value="${currentConversationData.contact_email || ''}" class="w-full px-3 py-2 rounded-lg border border-slate-200">
        </div>
        <div class="flex justify-end space-x-2 pt-2">
          <button type="button" onclick="document.getElementById('chat-edit-customer-modal').remove()" class="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 font-semibold">Cancel</button>
          <button type="submit" class="px-4 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-700 text-white font-bold">Save Changes</button>
        </div>
      </form>
    </div>
  `;
  if (window.lucide) lucide.createIcons();
}

async function submitEditChatCustomer(e) {
  e.preventDefault();
  if (!currentConversationData) return;
  const name = document.getElementById('chat-edit-name')?.value?.trim();
  const email = document.getElementById('chat-edit-email')?.value?.trim() || null;
  if (!name) return;

  try {
    if (currentConversationData.customer_id) {
      await api(`/api/v1/crm/customers/${currentConversationData.customer_id}`, {
        method: 'PUT',
        body: JSON.stringify({ full_name: name, email })
      });
    }
    await api('/api/v1/crm/whatsapp-suite/contacts', {
      method: 'POST',
      body: JSON.stringify({
        phone: currentConversationData.contact_phone,
        name,
        email,
        customer_id: currentConversationData.customer_id || null
      })
    });
    currentConversationData.contact_name = name;
    currentConversationData.contact_email = email;
    document.getElementById('chat-edit-customer-modal')?.remove();
    const custPane = document.getElementById('inbox-customer-details-pane');
    if (custPane) custPane.innerHTML = renderCustomerDetailsPaneHtml(currentConversationData);
    const chatPane = document.getElementById('inbox-chat-pane');
    if (chatPane) chatPane.innerHTML = renderActiveChatPaneHtml(currentConversationData);
    if (window.lucide) lucide.createIcons();
    showToast('Customer profile updated', 'success');
  } catch (err) {
    showToast('Failed to update customer: ' + err.message, 'error');
  }
}

function handleInboxPosOrder() {
  // Pre-load items into POS and switch view
  showToast('Opening POS Checkout with cart items...', 'info');
  switchView('offline-sales');
}

function openOrderTrackerModal() {
  const modalHtml = `
    <div id="order-tracker-modal" class="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div class="bg-white rounded-2xl w-full max-w-md p-6 border border-slate-200 shadow-2xl space-y-4">
        <div class="flex items-center justify-between pb-3 border-b border-slate-100">
          <div class="flex items-center space-x-2">
            <i data-lucide="truck" class="w-5 h-5 text-purple-600"></i>
            <h3 class="font-bold text-sm text-slate-900">Order Delivery Tracking</h3>
          </div>
          <button onclick="document.getElementById('order-tracker-modal').remove()" class="p-1 text-slate-400 hover:text-slate-600">
            <i data-lucide="x" class="w-4 h-4"></i>
          </button>
        </div>

        <div class="p-3 bg-purple-50 rounded-xl space-y-1">
          <div class="flex justify-between text-xs font-bold text-purple-900">
            <span>Order #NB48219</span>
            <span>Delivered</span>
          </div>
          <div class="text-[11px] text-purple-700">Recipient: Ananya Sharma • Banjara Hills, Hyderabad</div>
          <div class="text-[10px] text-purple-600">Items: 2 kg Bilona A2 Desi Ghee, 1 L Wood-Pressed Groundnut Oil</div>
        </div>

        <!-- 4-Step Stepper -->
        <div class="space-y-4 py-2">
          <div class="flex items-start space-x-3">
            <div class="w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center text-xs font-bold">✓</div>
            <div>
              <div class="text-xs font-bold text-slate-900">Order Confirmed</div>
              <div class="text-[10px] text-slate-400">24 Nov, 2026 at 04:15 PM</div>
            </div>
          </div>
          <div class="flex items-start space-x-3">
            <div class="w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center text-xs font-bold">✓</div>
            <div>
              <div class="text-xs font-bold text-slate-900">Packed at Amberpet Store</div>
              <div class="text-[10px] text-slate-400">25 Nov, 2026 at 09:30 AM</div>
            </div>
          </div>
          <div class="flex items-start space-x-3">
            <div class="w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center text-xs font-bold">✓</div>
            <div>
              <div class="text-xs font-bold text-slate-900">Out for Delivery (Hyderabad Local)</div>
              <div class="text-[10px] text-slate-400">25 Nov, 2026 at 11:00 AM • Rider: Ramesh (+91 98480 11223)</div>
            </div>
          </div>
          <div class="flex items-start space-x-3">
            <div class="w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center text-xs font-bold">✓</div>
            <div>
              <div class="text-xs font-bold text-emerald-700">Delivered Successfully</div>
              <div class="text-[10px] text-slate-400">25 Nov, 2026 at 01:45 PM • OTP Verified</div>
            </div>
          </div>
        </div>

        <button onclick="document.getElementById('order-tracker-modal').remove()" class="w-full py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-colors">
          Close Tracking
        </button>
      </div>
    </div>
  `;
  document.body.insertAdjacentHTML('beforeend', modalHtml);
  lucide.createIcons();
}

function openNewChatModal() {
  let modal = document.getElementById('wa-new-chat-modal');
  if (modal) modal.remove();
  modal = document.createElement('div');
  modal.id = 'wa-new-chat-modal';
  modal.className = 'fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4';
  modal.innerHTML = `
    <div class="bg-white rounded-2xl w-full max-w-md p-6 border border-slate-200 shadow-2xl space-y-4">
      <div class="flex items-center justify-between pb-3 border-b border-slate-100">
        <h3 class="font-bold text-sm text-slate-900">Start New WhatsApp Chat</h3>
        <button onclick="document.getElementById('wa-new-chat-modal').remove()" class="p-1 text-slate-400 hover:text-slate-600"><i data-lucide="x" class="w-4 h-4"></i></button>
      </div>
      <form onsubmit="submitNewWaChatModal(event)" class="space-y-3 text-xs">
        <div>
          <label class="block font-semibold text-slate-700 mb-1">Customer Name *</label>
          <input type="text" id="wa-start-chat-name" required placeholder="e.g. Kavya S" class="w-full px-3 py-2 rounded-lg border border-slate-200">
        </div>
        <div>
          <label class="block font-semibold text-slate-700 mb-1">WhatsApp Phone *</label>
          <input type="tel" id="wa-start-chat-phone" required placeholder="+91 98490 12345" class="w-full px-3 py-2 rounded-lg border border-slate-200 font-mono">
        </div>
        <div class="flex justify-end space-x-2 pt-2">
          <button type="button" onclick="document.getElementById('wa-new-chat-modal').remove()" class="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 font-semibold">Cancel</button>
          <button type="submit" id="wa-start-chat-btn" class="px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-700 text-white font-semibold">Open Live Chat</button>
        </div>
      </form>
    </div>
  `;
  document.body.appendChild(modal);
  if (window.lucide) lucide.createIcons();
}

async function submitNewWaChatModal(e) {
  e.preventDefault();
  const btn = document.getElementById('wa-start-chat-btn');
  if (btn) btn.disabled = true;
  const name = document.getElementById('wa-start-chat-name').value.trim();
  const phone = document.getElementById('wa-start-chat-phone').value.trim();
  let newId = 'conv_' + Date.now();
  try {
    const res = await api('/api/v1/crm/whatsapp-suite/inbox/start-chat', {
      method: 'POST',
      body: JSON.stringify({ name, phone })
    });
    if (res?.conversation?.id) newId = res.conversation.id;
  } catch (_) {}

  if (!currentInboxConversations.some(c => c.id === newId)) {
    currentInboxConversations.unshift({
      id: newId,
      contact_name: name,
      contact_phone: phone,
      avatar: name.substring(0, 2).toUpperCase(),
      avatarBg: 'bg-purple-100 text-purple-800',
      last_message_at: 'Just now',
      last_message_preview: 'Started new conversation',
      status: 'OPEN',
      channel_source: 'WHATSAPP_DIRECT',
      badges: ['New Chat', 'Store Enquiry'],
      unread_count: 0,
      since: 'Today',
      total_orders: 0,
      total_spent: 0,
      preferred_categories: ['Ghee'],
      consent_optin: true,
      last_order: { id: 'None', items: 'No orders yet', date: '-', status: 'New' },
      messages: [
        {
          id: 'msg_' + Date.now(),
          sender_type: 'AGENT',
          direction: 'OUTBOUND',
          status: 'SENT',
          content: `Namaste ${name}! Welcome to Nastro Blu — Choose Better. Eat Better. How can we assist you with our natural foods today?`,
          created_at: 'Just now'
        }
      ]
    });
  }
  document.getElementById('wa-new-chat-modal')?.remove();
  selectInboxConversation(newId);
  showToast(`Live Chat opened with ${name}`, 'success');
}

function scrollMessagesToBottom() {
  setTimeout(() => {
    const el = document.getElementById('inbox-messages-timeline');
    if (el) el.scrollTop = el.scrollHeight;
  }, 50);
}

function formatTime(isoStr) {
  if (!isoStr) return '11:24 AM';
  if (isoStr.includes(':') && !isoStr.includes('T')) return isoStr;
  try {
    const d = new Date(isoStr);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch (e) {
    return '11:24 AM';
  }
}

function getInitials(name) {
  if (!name) return 'NB';
  const parts = name.trim().split(' ');
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}
