// Nastro Blu WhatsApp CRM Seed Data
const { getDb, execute, query, queryOne, transaction } = require('./index');

function seedWhatsApp() {
  transaction(() => {
    // 1. Account
    execute(`INSERT OR REPLACE INTO whatsapp_accounts (id, account_name, phone_number_id, waba_id, display_phone_number, verified_name, quality_rating, messaging_limit_tier, status, api_token_preview, webhook_secret)
      VALUES ('waba_nb_hyd', 'Nastro Blu Official', '109845729103847', 'waba_994827104928172', '+91 91000 12345', 'Nastro Blu', 'GREEN', 'TIER_100K', 'CONNECTED', 'EAAGnb9Z...prod2026', 'nb_wh_secret_live_2026')`);

    // 2. Agents
    const users = query("SELECT id, full_name, role FROM crm_users");
    for (const u of users) {
      execute(`INSERT OR REPLACE INTO whatsapp_agents (id, user_id, display_name, status, max_concurrent_chats, current_active_chats, auto_assign_enabled, avg_response_time_seconds, resolved_count)
        VALUES (?, ?, ?, 'ONLINE', 10, 2, 1, 95, 48)`,
        ['wa_agent_' + u.id, u.id, u.full_name]);
    }

    // 3. Contacts
    const customers = query("SELECT id, full_name, phone, email, rfm_segment, total_spent FROM customers");
    const sampleContacts = [
      {
        id: 'wac_priya',
        customer_id: customers.find(c => c.phone.includes('9876543210'))?.id || null,
        phone: '+919876543210',
        name: 'Priya Menon',
        email: 'priya.menon@gmail.com',
        tags: JSON.stringify(['VIP', 'Ghee Lover', 'D.D. Colony']),
        lead_status: 'CUSTOMER',
        channel_source: 'ORGANIC'
      },
      {
        id: 'wac_rohan',
        customer_id: customers.find(c => c.phone.includes('9822144789'))?.id || null,
        phone: '+919822144789',
        name: 'Rohan Kulkarni',
        email: 'rohan.k@gmail.com',
        tags: JSON.stringify(['Repeat Buyer', 'Cold Pressed Oils']),
        lead_status: 'CUSTOMER',
        channel_source: 'POS_QR'
      },
      {
        id: 'wac_srinivas',
        customer_id: customers.find(c => c.phone.includes('9849012345'))?.id || null,
        phone: '+919849012345',
        name: 'Dr. Srinivas Rao',
        email: 'srinivas.rao@osmania.ac.in',
        tags: JSON.stringify(['VIP', 'Raw Honey', 'Sesame Oil Bulk']),
        lead_status: 'CUSTOMER',
        channel_source: 'WEBSITE_WIDGET'
      },
      {
        id: 'wac_anitha',
        customer_id: customers.find(c => c.phone.includes('9988776655'))?.id || null,
        phone: '+919988776655',
        name: 'Anitha Reddy',
        email: 'anitha.reddy@yahoo.com',
        tags: JSON.stringify(['Regular', 'Bilona Ghee']),
        lead_status: 'CUSTOMER',
        channel_source: 'ADS_INSTAGRAM'
      },
      {
        id: 'wac_vikram',
        customer_id: customers.find(c => c.phone.includes('9700112233'))?.id || null,
        phone: '+919700112233',
        name: 'Vikram Deshmukh',
        email: 'vikram.d@outlook.com',
        tags: JSON.stringify(['New Lead', 'Inquiry']),
        lead_status: 'QUALIFIED',
        channel_source: 'ADS_INSTAGRAM'
      },
      {
        id: 'wac_kavya',
        customer_id: null,
        phone: '+919849098765',
        name: 'Kavya Sharma',
        email: 'kavya.sharma@gmail.com',
        tags: JSON.stringify(['Instagram Ad Lead', 'Festive Hamper']),
        lead_status: 'NEW_LEAD',
        channel_source: 'ADS_INSTAGRAM'
      }
    ];

    for (const c of sampleContacts) {
      execute(`INSERT OR REPLACE INTO whatsapp_contacts (id, customer_id, phone, name, email, opt_in_status, tags, lead_status, total_messages_sent, total_messages_received)
        VALUES (?, ?, ?, ?, ?, 'OPTED_IN', ?, ?, 8, 5)`,
        [c.id, c.customer_id, c.phone, c.name, c.email, c.tags, c.lead_status]);

      execute(`INSERT OR REPLACE INTO whatsapp_contact_consents (id, contact_id, consent_type, source, proof_text)
        VALUES (?, ?, 'OPT_IN', 'WEBSITE_CHECKOUT', 'Explicit opt-in checked during order checkout')`,
        ['wacc_' + c.id, c.id]);
    }

    // 4. Pre-approved Templates
    const templates = [
      {
        id: 'tmpl_order_conf',
        name: 'order_confirmation',
        category: 'UTILITY',
        status: 'APPROVED',
        header_type: 'IMAGE',
        header_content: 'https://nastroblu.in/assets/banner_confirm.jpg',
        body_text: 'Namaste {{customer_name}}! We have received your order #{{order_number}}. Items: {{items_summary}}. Total: ₹{{total_amount}}. Preparing fresh from our Hyderabad store now. 🌿',
        footer_text: 'Nastro Blu — Choose Better. Eat Better.',
        buttons_json: JSON.stringify([
          { type: 'URL', text: 'Track Order', url: 'https://nastroblu.in/track?order={{order_number}}' },
          { type: 'QUICK_REPLY', text: 'Talk to Support' }
        ])
      },
      {
        id: 'tmpl_order_dispatch',
        name: 'order_dispatch_update',
        category: 'UTILITY',
        status: 'APPROVED',
        header_type: 'TEXT',
        header_content: '🚚 Order Dispatched',
        body_text: 'Namaste {{customer_name}}! Your farm-fresh package for order #{{order_number}} is packed with care and handed over to our courier partner. Expect delivery in Hyderabad within 24 hours.',
        footer_text: 'Nastro Blu Delivery Care',
        buttons_json: JSON.stringify([
          { type: 'URL', text: 'Live Tracking', url: 'https://nastroblu.in/track' },
          { type: 'QUICK_REPLY', text: 'Delivery Instructions' }
        ])
      },
      {
        id: 'tmpl_festive_hamper',
        name: 'festive_harvest_collection',
        category: 'MARKETING',
        status: 'APPROVED',
        header_type: 'IMAGE',
        header_content: 'https://nastroblu.in/assets/festive_hamper.jpg',
        body_text: 'Namaste {{customer_name}}! Celebrate this festive season with authentic nutrition. Explore our curated Festive Dry Fruit & Bilona Ghee Hampers at an exclusive 10% privilege with code {{coupon_code}}.',
        footer_text: 'Offer valid till Sunday midnight.',
        buttons_json: JSON.stringify([
          { type: 'URL', text: 'Shop Festive Hampers', url: 'https://nastroblu.in/collections/festive' },
          { type: 'QUICK_REPLY', text: 'Request Gift Catalog' }
        ])
      },
      {
        id: 'tmpl_abandoned_cart',
        name: 'abandoned_cart_reminder',
        category: 'MARKETING',
        status: 'APPROVED',
        header_type: 'NONE',
        header_content: null,
        body_text: 'Namaste {{customer_name}}! You left some honest, wholesome essentials in your cart ({{cart_items}}). Fresh batches sell fast! Would you like to complete your order today with free express delivery?',
        footer_text: 'Nastro Blu Cart Concierge',
        buttons_json: JSON.stringify([
          { type: 'URL', text: 'Complete My Order', url: 'https://nastroblu.in/cart' },
          { type: 'QUICK_REPLY', text: 'Need Help Choosing' }
        ])
      },
      {
        id: 'tmpl_reorder_oil',
        name: 'cold_pressed_oil_replenishment',
        category: 'MARKETING',
        status: 'APPROVED',
        header_type: 'NONE',
        header_content: null,
        body_text: 'Namaste {{customer_name}}! It has been 25 days since your last purchase of Wood Cold-Pressed Groundnut Oil. Would you like a fresh batch delivered to your doorstep this week? Reply YES for 1-click dispatch.',
        footer_text: 'Nastro Blu Replenishment Care',
        buttons_json: JSON.stringify([
          { type: 'QUICK_REPLY', text: 'Yes, Send 1L' },
          { type: 'QUICK_REPLY', text: 'Yes, Send 2L' },
          { type: 'QUICK_REPLY', text: 'Remind me later' }
        ])
      }
    ];

    for (const t of templates) {
      execute(`INSERT OR REPLACE INTO whatsapp_templates (id, name, language, category, status, header_type, header_content, body_text, footer_text, buttons_json)
        VALUES (?, ?, 'en_US', ?, ?, ?, ?, ?, ?, ?)`,
        [t.id, t.name, t.category, t.status, t.header_type, t.header_content, t.body_text, t.footer_text, t.buttons_json]);
    }

    // 5. Shared Inbox Conversations & Messages
    const managerUser = queryOne("SELECT id FROM crm_users WHERE role = 'STORE_MANAGER' LIMIT 1") || { id: 'usr_mgr_ananya' };

    const convPriya = 'conv_priya_01';
    execute(`INSERT OR REPLACE INTO whatsapp_conversations (id, contact_id, assigned_agent_id, status, priority, channel_source, last_message_preview, last_message_direction, unread_count, session_window_expires_at)
      VALUES (?, 'wac_priya', ?, 'OPEN', 'HIGH', 'ORGANIC', 'Thank you! The Bilona Ghee aroma is magnificent. When is the next batch of wild honey arriving?', 'INBOUND', 1, datetime('now', '+20 hours'))`,
      [convPriya, managerUser.id]);

    execute(`INSERT OR REPLACE INTO whatsapp_chat_messages (id, conversation_id, contact_id, sender_type, sender_id, message_type, content, direction, status, external_wamid, cost_inr)
      VALUES 
      ('msg_p1', '${convPriya}', 'wac_priya', 'SYSTEM', NULL, 'TEMPLATE', 'Namaste Priya! We have received your order #NB-10584 for 1L Bilona A2 Desi Cow Ghee and 2L Cold-Pressed Groundnut Oil. Total: ₹2,760.', 'OUTBOUND', 'READ', 'wamid_p1', 0.115),
      ('msg_p2', '${convPriya}', 'wac_priya', 'CUSTOMER', 'wac_priya', 'TEXT', 'Thank you! The Bilona Ghee aroma is magnificent. When is the next batch of wild honey arriving?', 'INBOUND', 'READ', 'wamid_p2', 0.0),
      ('msg_p3', '${convPriya}', 'wac_priya', 'AGENT', '${managerUser.id}', 'TEXT', 'Namaste Priya ji! So glad you love the A2 ghee! Our fresh raw multiflora honey batch arrives this Thursday directly from the forest apiary. Shall I reserve a 500g jar for you?', 'OUTBOUND', 'DELIVERED', 'wamid_p3', 0.0)`);

    const convVikram = 'conv_vikram_02';
    execute(`INSERT OR REPLACE INTO whatsapp_conversations (id, contact_id, assigned_agent_id, status, priority, channel_source, last_message_preview, last_message_direction, unread_count, session_window_expires_at)
      VALUES (?, 'wac_vikram', ?, 'OPEN', 'MEDIUM', 'ADS_INSTAGRAM', 'Hi, I saw your Instagram ad for wood-pressed sesame oil. Can you share the lab test report?', 'INBOUND', 1, datetime('now', '+18 hours'))`,
      [convVikram, managerUser.id]);

    execute(`INSERT OR REPLACE INTO whatsapp_chat_messages (id, conversation_id, contact_id, sender_type, sender_id, message_type, content, direction, status, external_wamid, cost_inr)
      VALUES 
      ('msg_v1', '${convVikram}', 'wac_vikram', 'CUSTOMER', 'wac_vikram', 'TEXT', 'Hi, I saw your Instagram ad for wood-pressed sesame oil. Can you share the lab test report?', 'INBOUND', 'READ', 'wamid_v1', 0.0),
      ('msg_v2', '${convVikram}', 'wac_vikram', 'BOT', 'bot', 'TEXT', 'Namaste Vikram! Welcome to Nastro Blu. Here is our certified NABL lab test report verifying 0% adulteration and 100% cold extraction purity.', 'OUTBOUND', 'DELIVERED', 'wamid_v2', 0.0)`);

    const convSrinivas = 'conv_srinivas_03';
    execute(`INSERT OR REPLACE INTO whatsapp_conversations (id, contact_id, assigned_agent_id, status, priority, channel_source, last_message_preview, last_message_direction, unread_count)
      VALUES (?, 'wac_srinivas', ?, 'RESOLVED', 'LOW', 'WEBSITE_WIDGET', 'Your order #NB-10334 has been delivered. Thank you for choosing Nastro Blu!', 'OUTBOUND', 0)`,
      [convSrinivas, managerUser.id]);

    execute(`INSERT OR REPLACE INTO whatsapp_chat_messages (id, conversation_id, contact_id, sender_type, sender_id, message_type, content, direction, status, external_wamid, cost_inr)
      VALUES 
      ('msg_s1', '${convSrinivas}', 'wac_srinivas', 'SYSTEM', NULL, 'TEMPLATE', 'Your order #NB-10334 has been delivered. Thank you for choosing Nastro Blu!', 'OUTBOUND', 'READ', 'wamid_s1', 0.115)`);

    const convAnitha = 'conv_anitha_04';
    execute(`INSERT OR REPLACE INTO whatsapp_conversations (id, contact_id, assigned_agent_id, status, priority, channel_source, last_message_preview, last_message_direction, unread_count, session_window_expires_at)
      VALUES (?, 'wac_anitha', ?, 'OPEN', 'HIGH', 'ADS_INSTAGRAM', 'Hi Anitha! Standard delivery across Hyderabad is free on orders above ₹999.', 'OUTBOUND', 0, datetime('now', '+22 hours'))`,
      [convAnitha, managerUser.id]);

    execute(`INSERT OR REPLACE INTO whatsapp_chat_messages (id, conversation_id, contact_id, sender_type, sender_id, message_type, content, direction, status, external_wamid, cost_inr)
      VALUES 
      ('msg_a1', '${convAnitha}', 'wac_anitha', 'CUSTOMER', 'wac_anitha', 'TEXT', 'What are the delivery charges for Jubilee Hills?', 'INBOUND', 'READ', 'wamid_a1', 0.0),
      ('msg_a2', '${convAnitha}', 'wac_anitha', 'AGENT', '${managerUser.id}', 'TEXT', 'Hi Anitha! Standard delivery across Hyderabad is free on orders above ₹999. Express same-day delivery is ₹99.', 'OUTBOUND', 'DELIVERED', 'wamid_a2', 0.0)`);

    const convRohan = 'conv_rohan_05';
    execute(`INSERT OR REPLACE INTO whatsapp_conversations (id, contact_id, assigned_agent_id, status, priority, channel_source, last_message_preview, last_message_direction, unread_count, session_window_expires_at)
      VALUES (?, 'wac_rohan', ?, 'OPEN', 'MEDIUM', 'POS_QR', 'Can I get a bulk order discount for 5 jars of Bilona Ghee?', 'INBOUND', 1, datetime('now', '+16 hours'))`,
      [convRohan, managerUser.id]);

    execute(`INSERT OR REPLACE INTO whatsapp_chat_messages (id, conversation_id, contact_id, sender_type, sender_id, message_type, content, direction, status, external_wamid, cost_inr)
      VALUES 
      ('msg_r1', '${convRohan}', 'wac_rohan', 'CUSTOMER', 'wac_rohan', 'TEXT', 'Can I get a bulk order discount for 5 jars of Bilona Ghee?', 'INBOUND', 'READ', 'wamid_r1', 0.0),
      ('msg_r2', '${convRohan}', 'wac_rohan', 'AGENT', '${managerUser.id}', 'TEXT', 'Hello Rohan! Absolutely, for 5+ jars of 1L Bilona Ghee, you receive an automatic 10% wholesale discount plus complimentary gift packaging.', 'OUTBOUND', 'DELIVERED', 'wamid_r2', 0.0)`);

    // 6. Dynamic Smart Segments
    execute(`INSERT OR REPLACE INTO whatsapp_segments (id, name, description, filter_criteria, contact_count)
      VALUES 
      ('seg_vip', 'VIP Blue Ribbon Club', 'Customers who spent > ₹10,000 or placed 5+ orders', '{"min_spent":10000,"min_orders":5}', 78),
      ('seg_repeat', 'Returning Customers', 'Purchased at least twice in the past 12 months', '{"min_orders":2}', 534),
      ('seg_cart_abandon', 'Cart Abandoners (Last 7 Days)', 'Added items to cart on nastroblu.in without completing payment', '{"event":"cart_abandoned","window_days":7}', 42),
      ('seg_oil_reorder', 'Oil Replenishment Due', 'Last cold-pressed oil order was 25+ days ago', '{"category":"oils","days_elapsed_min":25}', 118),
      ('seg_inactive', 'At-Risk Inactive (> 60 Days)', 'Previously active buyers with no purchase in over 60 days', '{"days_inactive_min":60}', 192)`);

    // 7. Campaigns
    execute(`INSERT OR REPLACE INTO whatsapp_campaigns (id, name, objective, campaign_type, template_id, audience_segment_id, scheduled_at, status, total_recipients, sent_count, delivered_count, read_count, replied_count, conversions_count, attributed_revenue, total_cost_paise, total_cost_inr)
      VALUES 
      ('camp_festive_01', 'Festival Hamper Privilege Broadcast', 'SALES_CONVERSION', 'ONE_TIME_BROADCAST', 'tmpl_festive_hamper', 'seg_repeat', '2026-11-15 10:00:00', 'COMPLETED', 534, 534, 524, 288, 67, 43, 149000.0, 41898, 418.98),
      ('camp_ghee_vip', 'Winter Bilona A2 Ghee Harvest Exclusive', 'SALES_CONVERSION', 'ONE_TIME_BROADCAST', 'tmpl_festive_hamper', 'seg_vip', '2026-11-18 11:30:00', 'COMPLETED', 78, 78, 77, 53, 24, 19, 83600.0, 6120, 61.20),
      ('camp_cart_auto', 'Automated Cart Recovery Engine', 'ABANDONED_CART', 'TRIGGERED', 'tmpl_abandoned_cart', 'seg_cart_abandon', NULL, 'RUNNING', 126, 126, 122, 89, 31, 28, 56400.0, 9886, 98.86)`);

    // 8. Chatbot Flow
    const chatbotNodes = [
      {
        id: 'node_start',
        type: 'START',
        title: 'Greeting Entrypoint',
        message: 'Namaste! Welcome to Nastro Blu — Choose Better. Eat Better. 🌿 How can we assist you today?',
        buttons: ['Browse Products', 'Track My Order', 'Offers & Privilege', 'Talk to Human Support']
      },
      {
        id: 'node_browse',
        type: 'CATALOG_LOOKUP',
        title: 'Catalog Categories',
        message: 'Please choose which wholesome category you would like to explore:',
        buttons: ['Wood Cold-Pressed Oils', 'Bilona A2 Desi Cow Ghee', 'Raw Honey & Sweets', 'Dry Fruit Hampers']
      },
      {
        id: 'node_track',
        type: 'ORDER_LOOKUP',
        title: 'Order Status Query',
        message: 'Please provide your 5-digit Order ID (e.g. 10584) or phone number, and we will look up the status instantly.'
      },
      {
        id: 'node_support',
        type: 'AGENT_HANDOFF',
        title: 'Live Agent Transfer',
        message: 'Connecting you to our store manager at Bagh Amberpet counter. A team member will reply in ~2 minutes.'
      }
    ];

    execute(`INSERT OR REPLACE INTO whatsapp_chatbot_flows (id, title, keyword_triggers, status, flow_structure, total_triggers, handoff_rate)
      VALUES ('cb_nastroblu_main', 'Nastro Blu Store Concierge Bot', '["hi","hello","menu","namaste","help","order"]', 'PUBLISHED', ?, 428, 14.5)`,
      [JSON.stringify(chatbotNodes)]);

    // 9. Click-to-WhatsApp Ads
    execute(`INSERT OR REPLACE INTO whatsapp_ad_leads (id, ad_id, ad_name, campaign_name, platform, phone, contact_id, initial_message, lead_score, qualification_status, ad_spend_inr, attributed_revenue_inr)
      VALUES 
      ('lead_ig_01', 'ad_ig_bilona_video', 'Bilona A2 Ghee Churning Video Ad', 'Festive Wellness Hyderabad', 'INSTAGRAM', '+919700112233', 'wac_vikram', 'Hi, I saw your Instagram ad for wood-pressed sesame oil. Can you share the lab test report?', 85, 'QUALIFIED', 450.0, 3760.0),
      ('lead_ig_02', 'ad_ig_oil_combo', 'Cold Pressed Groundnut Oil Combo', 'Pure Cooking Oils Hyderabad', 'INSTAGRAM', '+919849098765', 'wac_kavya', 'Interested in the 5L Groundnut Oil Festive Can pack.', 90, 'NEW', 320.0, 0.0),
      ('lead_fb_03', 'ad_fb_gift_hamper', 'Nastro Blu Dry Fruit Corporate Hampers', 'Diwali & New Year B2B Gifting', 'FACEBOOK', '+919822144789', 'wac_rohan', 'Need 10 hampers for our office team in Banjara Hills.', 95, 'WON', 650.0, 24000.0)`);

    // 10. Automation Flows
    execute(`INSERT OR REPLACE INTO whatsapp_automation_flows (id, name, description, trigger_type, status, flow_nodes, execution_count)
      VALUES 
      ('flow_cart_recov', 'Abandoned Cart Multi-Step Journey', 'Triggers 30 mins after customer leaves unpurchased items on nastroblu.in', 'CART_ABANDONED', 'ACTIVE', '{"delay_mins":30,"template":"abandoned_cart_reminder","followup_hours":24}', 126),
      ('flow_dispatch_alert', 'Instant Dispatch Notification', 'Fires as soon as order status changes to PACKED or SHIPPED', 'ORDER_PLACED', 'ACTIVE', '{"template":"order_dispatch_update"}', 1842),
      ('flow_post_deliv', 'Post-Delivery Experience & Review', 'Fires 48 hours after delivery asking for honest product review', 'ORDER_DELIVERED', 'ACTIVE', '{"delay_hours":48}', 942)`);

    // 11. Usage Costs (Billing Ledger using Meta official India rates in integer paise & INR)
    execute(`INSERT OR REPLACE INTO whatsapp_usage_costs (id, conversation_category, rate_paise, rate_inr, messages_count, total_cost_paise, total_cost_inr, reference_id)
      VALUES 
      ('cost_01', 'MARKETING', 78, 0.7846, 534, 41898, 418.98, 'camp_festive_01'),
      ('cost_02', 'MARKETING', 78, 0.7846, 78, 6120, 61.20, 'camp_ghee_vip'),
      ('cost_03', 'UTILITY', 12, 0.1150, 1842, 21183, 211.83, 'order_confirmations'),
      ('cost_04', 'SERVICE', 0, 0.0000, 428, 0, 0.00, 'customer_service_window')`);

    // 12. Catalog Sync
    execute(`INSERT OR REPLACE INTO whatsapp_catalog_syncs (id, catalog_id, total_products_synced, status, sync_details)
      VALUES ('sync_01', 'fb_cat_nb_hyd_2026', 18, 'SUCCESS', 'All 18 active product variants synced with WhatsApp commerce catalog.')`);

    console.log('✅ WhatsApp CRM Seed Completed Successfully!');
  });
}

if (require.main === module) {
  seedWhatsApp();
}

module.exports = { seedWhatsApp };
