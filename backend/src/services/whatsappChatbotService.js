// WhatsApp Chatbot Flow Builder & Sandbox Engine
const { query, queryOne, execute } = require('../db');

function getChatbotFlow(flowId = 'cb_nastroblu_main') {
  const flow = queryOne('SELECT * FROM whatsapp_chatbot_flows WHERE id = ?', [flowId]);
  if (!flow) return null;

  return {
    ...flow,
    keyword_triggers: JSON.parse(flow.keyword_triggers || '[]'),
    flow_structure: JSON.parse(flow.flow_structure || '[]')
  };
}

function updateChatbotFlow(flowId = 'cb_nastroblu_main', { title, keyword_triggers, nodes }) {
  execute(`
    UPDATE whatsapp_chatbot_flows
    SET title = COALESCE(?, title),
        keyword_triggers = COALESCE(?, keyword_triggers),
        flow_structure = COALESCE(?, flow_structure),
        updated_at = datetime('now')
    WHERE id = ?
  `, [
    title,
    keyword_triggers ? JSON.stringify(keyword_triggers) : null,
    nodes ? JSON.stringify(nodes) : null,
    flowId
  ]);

  return getChatbotFlow(flowId);
}

function testChatbotMessage(incomingMessage, sessionState = {}) {
  const text = (incomingMessage || '').trim().toLowerCase();
  const flow = getChatbotFlow();
  const nodes = flow ? flow.flow_structure : [];

  // Match keyword or button choice
  if (text.includes('hi') || text.includes('hello') || text.includes('menu') || text.includes('start') || text.includes('namaste')) {
    const startNode = nodes.find(n => n.type === 'START') || nodes[0];
    return {
      node_id: startNode.id,
      reply_text: startNode.message,
      buttons: startNode.buttons || [],
      handoff: false
    };
  }

  if (text.includes('browse') || text.includes('product') || text.includes('catalog') || text.includes('oil') || text.includes('ghee')) {
    const browseNode = nodes.find(n => n.type === 'CATALOG_LOOKUP') || nodes[1];
    return {
      node_id: browseNode.id,
      reply_text: browseNode.message,
      buttons: browseNode.buttons || [],
      handoff: false
    };
  }

  if (text.includes('track') || text.includes('status') || text.includes('order')) {
    const trackNode = nodes.find(n => n.type === 'ORDER_LOOKUP') || nodes[2];
    return {
      node_id: trackNode.id,
      reply_text: trackNode.message,
      buttons: ['Enter Order ID', 'Track by Phone'],
      handoff: false
    };
  }

  if (text.includes('support') || text.includes('agent') || text.includes('human') || text.includes('talk')) {
    const supportNode = nodes.find(n => n.type === 'AGENT_HANDOFF') || nodes[3];
    return {
      node_id: supportNode.id,
      reply_text: supportNode.message,
      buttons: [],
      handoff: true
    };
  }

  // Fallback
  return {
    node_id: 'node_fallback',
    reply_text: "Namaste! I'm Nastro Blu's digital assistant. Please select one of the options below, or type 'support' to talk directly to our Hyderabad store manager:",
    buttons: ['Browse Products', 'Track My Order', 'Offers', 'Talk to Human Support'],
    handoff: false
  };
}

module.exports = {
  getChatbotFlow,
  updateChatbotFlow,
  testChatbotMessage
};
