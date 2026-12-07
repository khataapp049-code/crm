// WhatsApp Forms & Flows Service (Interactive Form Ingestion)
const { query, queryOne, execute } = require('../db');
const crypto = require('node:crypto');

const PRECONFIGURED_FLOWS = [
  {
    id: 'flow_product_inquiry',
    title: 'Product Inquiry & Recommendation Form',
    category: 'CUSTOMER_SERVICE',
    status: 'ACTIVE',
    submissions_count: 54,
    fields: [
      { id: 'preferred_category', label: 'Which items are you interested in?', type: 'RADIO', options: ['Cold Pressed Cooking Oils', 'Vedic Bilona A2 Ghee', 'Raw Honey', 'Festive Gift Hampers'] },
      { id: 'family_size', label: 'Monthly consumption requirement', type: 'DROPDOWN', options: ['1-2 Litres (Small Family)', '3-5 Litres (Regular)', '10+ Litres (Bulk/Joint Family)'] },
      { id: 'delivery_city', label: 'Delivery Location in Hyderabad', type: 'TEXT' }
    ]
  },
  {
    id: 'flow_corporate_gifting',
    title: 'Corporate & Festive Bulk Gifting Form',
    category: 'SALES',
    status: 'ACTIVE',
    submissions_count: 22,
    fields: [
      { id: 'company_name', label: 'Company / Organization Name', type: 'TEXT' },
      { id: 'estimated_hampers', label: 'Number of hampers required', type: 'RADIO', options: ['10 - 25 Units', '25 - 50 Units', '50 - 100 Units', '100+ Units'] },
      { id: 'budget_per_hamper', label: 'Target budget per gift hamper', type: 'RADIO', options: ['₹800 - ₹1,200', '₹1,500 - ₹2,500', '₹3,000+ Luxury Wood Box'] }
    ]
  },
  {
    id: 'flow_return_feedback',
    title: 'Store Experience & Quality Review',
    category: 'FEEDBACK',
    status: 'ACTIVE',
    submissions_count: 89,
    fields: [
      { id: 'rating', label: 'How was the purity & taste of your Nastro Blu order?', type: 'STAR_RATING', max: 5 },
      { id: 'store_or_web', label: 'Where did you buy?', type: 'RADIO', options: ['Bagh Amberpet Store', 'nastroblu.in Online Store'] },
      { id: 'comments', label: 'Any suggestion or honest review for our team?', type: 'TEXTAREA' }
    ]
  }
];

function listFlows() {
  return PRECONFIGURED_FLOWS;
}

function submitFlowResponse(flowId, contactId, answers) {
  const flow = PRECONFIGURED_FLOWS.find(f => f.id === flowId);
  if (!flow) throw new Error('Flow not found');

  flow.submissions_count++;

  // Add an internal note or chat message
  return {
    success: true,
    flow_id: flowId,
    contact_id: contactId,
    timestamp: new Date().toISOString()
  };
}

module.exports = {
  listFlows,
  submitFlowResponse
};
