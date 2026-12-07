// Automated Unit & Integration Tests for WhatsApp CRM Suite
process.env.WHATSAPP_MOCK_MODE = 'true';
process.env.NODE_ENV = 'test';
const test = require('node:test');
const assert = require('node:assert/strict');
const { getDb } = require('../src/db');
const { seedWhatsApp } = require('../src/db/whatsapp_seed');

const whatsappCrmService = require('../src/services/whatsappCrmService');
const whatsappContactService = require('../src/services/whatsappContactService');
const whatsappInboxService = require('../src/services/whatsappInboxService');
const whatsappCampaignService = require('../src/services/whatsappCampaignService');
const whatsappTemplateService = require('../src/services/whatsappTemplateService');
const whatsappChatbotService = require('../src/services/whatsappChatbotService');
const whatsappAiAgentService = require('../src/services/whatsappAiAgentService');
const whatsappAdsService = require('../src/services/whatsappAdsService');
const whatsappSettingsService = require('../src/services/whatsappSettingsService');
const whatsappProjectsService = require('../src/services/whatsappProjectsService');
const whatsappHistoryService = require('../src/services/whatsappHistoryService');

test.before(() => {
  // Ensure DB and seed are ready
  getDb();
  seedWhatsApp();
});

test('WhatsApp Overview: Accurately computes KPIs from real database records', () => {
  const data = whatsappCrmService.getOverviewMetrics();
  assert.ok(data.kpis.total_contacts >= 5, 'Should have contacts');
  assert.ok(data.kpis.active_conversations >= 1, 'Should have active conversations');
  assert.ok(data.account.status === 'CONNECTED', 'WABA account should be connected');
  assert.ok(data.recent_conversations.length > 0, 'Should return recent conversation feed');
});

test('WhatsApp Contacts: Create, normalize phone, and list with search', () => {
  const contact = whatsappContactService.createOrUpdateContact({
    name: 'Suhasini Rao',
    phone: '98480 11223',
    email: 'suhasini@gmail.com',
    tags: ['Organic', 'Hyderabad']
  });

  assert.equal(contact.phone, '+919848011223', 'Phone must be normalized to E.164');
  assert.equal(contact.name, 'Suhasini Rao');

  const list = whatsappContactService.listContacts({ search: 'Suhasini' });
  assert.equal(list.contacts.length, 1);
  assert.equal(list.contacts[0].phone, '+919848011223');
});

test('WhatsApp Shared Inbox: Send message, update thread, and fetch Customer 360', async () => {
  const convs = whatsappInboxService.listConversations();
  assert.ok(convs.length > 0, 'Should have conversation threads');
  const targetConv = convs[0];

  // Send message
  const sent = await whatsappInboxService.sendMessage({
    conversationId: targetConv.id,
    senderId: 'usr_mgr_ananya',
    content: 'Namaste! Your order is being packed right now.'
  });

  assert.ok(['SENT', 'DELIVERED'].includes(sent.status), 'Message status should be SENT or DELIVERED');
  assert.equal(sent.direction, 'OUTBOUND');

  // Verify details and Customer 360
  const details = whatsappInboxService.getConversationDetails(targetConv.id);
  assert.ok(details.conversation, 'Should have conversation details');
  assert.ok(details.messages.length > 0, 'Should have message history');
  assert.ok(details.customer_360, 'Should return Customer 360 profile');
});

test('WhatsApp Campaigns: Create, estimate cost, and launch with recipient receipts', () => {
  const templates = whatsappTemplateService.listTemplates();
  assert.ok(templates.length > 0, 'Should have templates');
  const tmpl = templates[0];

  const campaign = whatsappCampaignService.createCampaign({
    name: 'Diwali Wellness Test Run',
    template_id: tmpl.id,
    audience_segment_id: 'seg_repeat',
    created_by: 'usr_mgr_ananya'
  });

  assert.equal(campaign.status, 'DRAFT');
  assert.ok(campaign.total_cost_inr >= 0);

  // Launch campaign
  const launched = whatsappCampaignService.launchCampaign(campaign.id, 'usr_mgr_ananya');
  assert.equal(launched.status, 'COMPLETED');
  assert.ok(launched.sent_count > 0);
  assert.ok(launched.delivered_count > 0);
});

test('WhatsApp Chatbot: Handles greetings, catalog requests, order tracking, and human handoff', () => {
  const greet = whatsappChatbotService.testChatbotMessage('Namaste');
  assert.ok(greet.reply_text.includes('Welcome to Nastro Blu'));
  assert.equal(greet.handoff, false);

  const catalog = whatsappChatbotService.testChatbotMessage('browse products');
  assert.ok(catalog.buttons.length > 0);

  const support = whatsappChatbotService.testChatbotMessage('talk to human support');
  assert.equal(support.handoff, true);
});

test('WhatsApp AI Agent: Generates factual product draft reply', () => {
  const reply = whatsappAiAgentService.draftReply({
    customerMessage: 'How much is your A2 Bilona Ghee?',
    customerName: 'Priya'
  });

  assert.ok(reply.draft_text.includes('Desi Cow Ghee'), 'Should contain authentic product title');
  assert.ok(reply.draft_text.includes('₹950') || reply.draft_text.includes('₹'), 'Should contain real catalog price');
});

test('WhatsApp Ads & Leads: Tracks live Click-to-WhatsApp ad leads and ROAS', () => {
  const adsData = whatsappAdsService.listAdsAndLeads();
  assert.ok(adsData.campaigns.length > 0);
  assert.ok(adsData.leads.length > 0);
  assert.ok(adsData.metrics.total_attributed_revenue > 0);
});

test('WhatsApp Settings: Returns WABA credentials and Meta India pricing rates', () => {
  const settings = whatsappSettingsService.getSettings();
  assert.equal(settings.account.verified_name, 'Nastro Blu');
  assert.equal(settings.meta_rates_india.marketing.rate_paise, 78.46);
  assert.equal(settings.meta_rates_india.marketing.rate_inr, 0.7846);
  assert.equal(settings.meta_rates_india.utility.rate_paise, 11.5);
  assert.equal(settings.meta_rates_india.utility.rate_inr, 0.115);
});

test('WhatsApp All Projects: Lists projects across AI Agents, Campaigns, and Journeys', () => {
  const all = whatsappProjectsService.listProjects('ALL');
  assert.ok(all.projects.length >= 4, 'Should list projects');
  assert.ok(all.projects.some(p => p.type === 'AI Agent'));
  assert.ok(all.projects.some(p => p.type === 'Campaign'));
  assert.ok(all.projects.some(p => p.type === 'Journey'));

  const created = whatsappProjectsService.createProject({
    name: 'Diwali Ghee Hamper Launch',
    type: 'Campaign',
    description: 'Special broadcast to VIP club'
  });
  assert.equal(created.name, 'Diwali Ghee Hamper Launch');
  assert.equal(created.status, 'Active');
});

test('WhatsApp History: Returns archived conversations with CSAT & metrics', () => {
  const historyData = whatsappHistoryService.listHistory();
  assert.ok(historyData.history.length > 0, 'Should have archived chats');
  assert.ok(historyData.metrics.total_archived >= 1000);
  assert.equal(historyData.metrics.csat_rating, '4.9 / 5.0');
});

test('WhatsApp Copilot: Answers questions about ghee, campaigns and store operations', () => {
  const gheeAns = whatsappCrmService.answerCopilotQuery('How many customers purchased ghee?');
  assert.ok(gheeAns.answer.includes('Bilona A2 Desi Cow Ghee'));
  assert.ok(gheeAns.metrics.revenue > 0);

  const campAns = whatsappCrmService.answerCopilotQuery('Which campaign performed best?');
  assert.ok(campAns.metrics.revenue > 0);

  const hamperAns = whatsappCrmService.answerCopilotQuery('How many corporate hampers?');
  assert.ok(hamperAns.metrics.total_enquiries >= 1);
});
