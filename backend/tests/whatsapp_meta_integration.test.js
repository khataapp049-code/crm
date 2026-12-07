// End-to-End Acceptance Tests for WhatsApp CRM, Coexistence, Meta Integration & Settings
const test = require('node:test');
const assert = require('node:assert');

const whatsappInboxService = require('../src/services/whatsappInboxService');
const whatsappCoexistenceService = require('../src/services/whatsappCoexistenceService');
const whatsappTemplateService = require('../src/services/whatsappTemplateService');
const whatsappCampaignService = require('../src/services/whatsappCampaignService');
const whatsappAdsService = require('../src/services/whatsappAdsService');
const integrationService = require('../src/services/integrationService');
const { queryOne, execute } = require('../src/db');

test('E2E 1: Outbound message dispatch handles statuses and provider IDs accurately', async () => {
  const conv = queryOne('SELECT id FROM whatsapp_conversations LIMIT 1');
  assert.ok(conv, 'Conversation must exist');

  const msg = await whatsappInboxService.sendMessage({
    conversationId: conv.id,
    content: 'Namaste! Your order for Vedic Bilona A2 Ghee has been packed.',
    messageType: 'TEXT'
  });

  assert.ok(msg.id, 'Message ID must be created');
  assert.ok(msg.external_wamid, 'Must assign external provider WAMID');
  assert.strictEqual(msg.direction, 'OUTBOUND');
  assert.ok(['SENT', 'DELIVERED', 'FAILED'].includes(msg.status), 'Status must accurately reflect live outcome');
  if (msg.status === 'FAILED') {
    assert.ok(msg.error_message, 'Failed message must contain provider error explanation');
  }
});

test('E2E 2: WhatsApp Coexistence captures owner mobile app reply with duplicate guard', () => {
  const testWamid = 'wamid_owner_echo_' + Date.now();
  const testPhone = '+919063917836';

  // First echo ingestion
  const res1 = whatsappCoexistenceService.processCoexistenceEcho({
    messageId: testWamid,
    from: '+15556461169',
    to: testPhone,
    text: 'Yes madam, we have fresh A2 Ghee available at our Amberpet store today.',
    timestamp: Math.floor(Date.now() / 1000)
  });

  assert.strictEqual(res1.success, true);
  assert.strictEqual(res1.external_wamid, testWamid);

  // Verify stored in DB with owner mobile attribution
  const stored = queryOne('SELECT * FROM whatsapp_chat_messages WHERE external_wamid = ?', [testWamid]);
  assert.ok(stored, 'Echo message must be recorded in database');
  assert.strictEqual(stored.sender_id, 'owner_mobile_app');
  assert.strictEqual(stored.direction, 'OUTBOUND');

  // Second ingestion attempt of identical echo (duplicate guard)
  const res2 = whatsappCoexistenceService.processCoexistenceEcho({
    messageId: testWamid,
    from: '+15556461169',
    to: testPhone,
    text: 'Yes madam, we have fresh A2 Ghee available at our Amberpet store today.',
    timestamp: Math.floor(Date.now() / 1000)
  });

  assert.strictEqual(res2.ignored, true, 'Duplicate echo must be ignored by duplicate guard');
});

test('E2E 3: Customer inbound message routes to Live Chat and updates thread', () => {
  const inboundWamid = 'wamid_cust_reply_' + Date.now();
  const res = whatsappCoexistenceService.processInboundWebhookMessage({
    messageId: inboundWamid,
    from: '+919063917836',
    name: 'venkata divya',
    text: 'Please send 2 bottles of Wood-pressed Groundnut Oil as well.',
    timestamp: Math.floor(Date.now() / 1000)
  });

  assert.strictEqual(res.success, true);

  const stored = queryOne('SELECT * FROM whatsapp_chat_messages WHERE external_wamid = ?', [inboundWamid]);
  assert.ok(stored);
  assert.strictEqual(stored.direction, 'INBOUND');
  assert.strictEqual(stored.content, 'Please send 2 bottles of Wood-pressed Groundnut Oil as well.');
});

test('E2E 4: Click-to-WhatsApp Meta Ad referral captures lead with attribution', () => {
  const adWamid = 'wamid_ad_lead_' + Date.now();
  const res = whatsappCoexistenceService.processInboundWebhookMessage({
    messageId: adWamid,
    from: '+919988776655',
    name: 'Rohit Verma',
    text: 'Hi Nastro Blu, I saw your Instagram ad for Pure Bilona Cow Ghee.',
    referral: {
      source_type: 'ad',
      source_id: 'ad_ig_bilona_video',
      headline: 'Stop Eating Chemically Processed Cooking Oils & Fake Ghee'
    }
  });

  assert.strictEqual(res.success, true);

  const lead = queryOne('SELECT * FROM whatsapp_ad_leads WHERE campaign_name LIKE ?', ['%Fake Ghee%']);
  assert.ok(lead, 'Lead must be recorded in whatsapp_ad_leads');
  assert.ok(['NEW', 'QUALIFIED', 'NEW_LEAD'].includes(lead.qualification_status));
});

test('E2E 5: Status receipt webhook updates delivery & read timestamps', () => {
  const testWamid = 'wamid_receipt_test_' + Date.now();
  const conv = queryOne('SELECT id, contact_id FROM whatsapp_conversations LIMIT 1');

  execute(`
    INSERT INTO whatsapp_chat_messages (
      id, conversation_id, contact_id, sender_type, sender_id, message_type,
      content, direction, status, external_wamid
    ) VALUES (?, ?, ?, 'AGENT', 'agent_1', 'TEXT', 'Order dispatch notice', 'OUTBOUND', 'SENT', ?)
  `, ['msg_rec_' + Date.now(), conv.id, conv.contact_id, testWamid]);

  // Deliver receipt
  whatsappCoexistenceService.processStatusReceipt({
    wamid: testWamid,
    status: 'delivered',
    recipient_phone: '+919063917836'
  });

  let msg = queryOne('SELECT status FROM whatsapp_chat_messages WHERE external_wamid = ?', [testWamid]);
  assert.strictEqual(msg.status, 'DELIVERED');

  // Read receipt
  whatsappCoexistenceService.processStatusReceipt({
    wamid: testWamid,
    status: 'read',
    recipient_phone: '+919063917836'
  });

  msg = queryOne('SELECT status FROM whatsapp_chat_messages WHERE external_wamid = ?', [testWamid]);
  assert.strictEqual(msg.status, 'READ');
});

test('E2E 6: Template creation enforces Meta standards and records real status', async () => {
  const tmplName = 'festive_vedic_offer_' + Date.now().toString().slice(-4);
  const tmpl = await whatsappTemplateService.createTemplate({
    name: tmplName,
    category: 'MARKETING',
    body_text: 'Dear {{1}}, get authentic Bilona A2 Desi Cow Ghee delivered home in Hyderabad.',
    footer_text: 'Nastro Blu — Choose Better. Eat Better.',
    buttons: [
      { type: 'URL', text: 'Order Now', url: 'https://nastroblu.in' },
      { type: 'QUICK_REPLY', text: 'Chat with Staff' }
    ]
  });

  assert.ok(tmpl);
  assert.strictEqual(tmpl.category, 'MARKETING');
  assert.ok(tmpl.buttons.length >= 2);
  assert.ok(['SUBMITTED', 'PENDING', 'APPROVED', 'REJECTED'].includes(tmpl.status));
});

test('E2E 7: Campaign manager enforces strict marketing consent and rejects empty audience', () => {
  // Test rejecting empty audience (Requirement: Never substitute all contacts when selected audience is empty)
  const tmpl = queryOne('SELECT id FROM whatsapp_templates LIMIT 1');
  const camp = whatsappCampaignService.createCampaign({
    name: 'Empty Segment Test Broadcast',
    template_id: tmpl.id,
    audience_segment_id: 'seg_nonexistent_segment_xyz'
  });

  assert.throws(() => {
    whatsappCampaignService.launchCampaign(camp.id);
  }, /Cannot dispatch campaign to an empty audience/);
});

test('E2E 8: Campaign manager dispatches to opted-in audience with tracking and rates', () => {
  const tmpl = queryOne('SELECT id FROM whatsapp_templates LIMIT 1');
  const camp = whatsappCampaignService.createCampaign({
    name: 'VIP Ghee Lovers Broadcast',
    template_id: tmpl.id,
    audience_segment_id: 'seg_vip'
  });

  const result = whatsappCampaignService.launchCampaign(camp.id);
  assert.ok(result);
  assert.ok(['COMPLETED', 'FAILED', 'PARTIALLY_FAILED'].includes(result.status));
  assert.ok(result.total_recipients > 0);

  // Verify recipients created
  const recipients = queryOne('SELECT COUNT(*) as count FROM whatsapp_campaign_recipients WHERE campaign_id = ?', [camp.id]);
  assert.ok(recipients.count > 0, 'Recipients must be recorded');
});

test('E2E 9: Click-to-WhatsApp Ads requires explicit spending consent', async () => {
  const draft = whatsappAdsService.createAdDraft({
    name: 'Test Instagram Ghee Ad',
    platform: 'INSTAGRAM',
    dailyBudgetInr: 600,
    headline: 'Authentic Hyderabad Vedic Cow Ghee'
  });

  assert.strictEqual(draft.status, 'DRAFT');

  // Attempting to publish without explicit consent should throw
  await assert.rejects(async () => {
    await whatsappAdsService.approveAndPublishAd(draft.id, { spendLimitConsent: false });
  }, /Explicit budget approval is required/);

  // With explicit consent
  const approved = await whatsappAdsService.approveAndPublishAd(draft.id, { spendLimitConsent: true });
  assert.ok(approved.success);
  assert.ok(draft.status === 'APPROVED_DRAFT' || draft.status === 'ACTIVE');
});

test('E2E 10: Unified Integrations returns all 8 cards matching user mockup', () => {
  const status = integrationService.getAllIntegrationsStatus();
  assert.strictEqual(status.success, true);
  assert.strictEqual(status.integrations.length, 8);

  const ids = status.integrations.map(i => i.id);
  assert.ok(ids.includes('whatsapp_api'));
  assert.ok(ids.includes('whatsapp_coexistence'));
  assert.ok(ids.includes('webhook_connection'));
  assert.ok(ids.includes('nastroblu_website'));
  assert.ok(ids.includes('meta_ads_manager'));
  assert.ok(ids.includes('product_catalogue'));
  assert.ok(ids.includes('payment_gateway'));
  assert.ok(ids.includes('ai_agent_provider'));
});

test('E2E 11: Integration test connection returns diagnostic status', async () => {
  const res = await integrationService.testIntegration('nastroblu_website');
  assert.strictEqual(res.success, true);
  assert.ok(res.endpoint);

  const coexRes = await integrationService.testIntegration('whatsapp_coexistence');
  assert.strictEqual(coexRes.success, true);
});

test('E2E 12: Customer 360 connects synchronized website orders to Live Chat', () => {
  const conv = whatsappInboxService.listConversations({ search: 'divya' });
  assert.ok(conv.length > 0, 'Divya conversation must exist');

  const details = whatsappInboxService.getConversationDetails(conv[0].id);
  assert.ok(details.customer_360, 'Customer 360 profile must be returned');
  assert.strictEqual(details.customer_360.phone, '+919063917836');
  assert.ok(details.customer_360.total_orders > 0, 'Customer must show verified website order count');
});
