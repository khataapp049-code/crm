# Nastro Blu Retail CRM & Point of Sale (POS) Platform

A production-ready, omni-channel retail management application built specifically for **Nastro Blu** (*"Choose Better. Eat Better."*), unifying their brick-and-mortar retail flagship in **D.D. Colony, Bagh Amberpet, Hyderabad** with their digital catalog storefront at [nastroblu.in](https://nastroblu.in/) and WhatsApp ordering pipelines.

---

## 🌟 Key Capabilities & Modules

1. **Executive Dashboard:** Live GMV, online vs. store sales breakdown, Average Order Value (AOV), customer repeat rate, real-time alerts.
2. **Point of Sale (POS) Counter Billing:** Fast counter billing for Hyderabad retail store cashiers with instant product search, customer mobile capture, UPI/Cash/Card payments, and thermal slip printing.
3. **Customer 360° Management:** Centralized identity linking mobile number across walk-ins and web orders, RFM segmentation (VIP, Regular, New, At-Risk, Inactive), order history, address book, and staff notes.
4. **Unified Order Management:** Web orders, WhatsApp orders, and walk-in purchases managed under a single status pipeline (`Pending` → `Confirmed` → `Packed` → `Shipped` → `Delivered` → `Cancelled`).
5. **Product Catalog & Live Inventory:** Batch numbers, expiry dates for perishables (such as slow-cooked fresh rabri and cold-pressed oils), low-stock thresholds, and stock movement audit trails.
6. **WhatsApp Communications Hub:** Meta WhatsApp Business Cloud API integration for automated order confirmations, dispatch updates, and two-way staff chat.
7. **Marketing Campaigns & Retention:** Replenishment cycle reminders for cooking oils and ghee, customer win-back broadcasts, and conversion tracking.
8. **Blue Ribbon Club (Loyalty Engine):** Double-entry points ledger, tiered memberships (Silver, Gold, Platinum), and checkout redemption.
9. **Financial & GST Tax Reports:** Indian GST slab breakdown (5% on edible oils & sweets, 12% on dry fruits), payment mode breakdown, and CSV exports.
10. **Staff Access Control (RBAC):** Role isolation for `SUPER_ADMIN`, `STORE_MANAGER`, `CASHIER`, `MARKETING_MANAGER`, and `INVENTORY_MANAGER`.
11. **Storefront Webhook Ingestion:** Idempotent order ingestion endpoint (`/api/v1/integrations/storefront/orders`) preventing duplicate orders.
12. **Hostinger VPS DevOps:** Docker Compose, Nginx reverse proxy, automated daily backup cron, and SSL runbooks.

---

## 🚀 Quick Start Guide

### 1. Run Automated Test Suite
The project includes a comprehensive test suite covering authentication, RBAC, customer 360, POS sales, inventory atomic decrements, idempotent order ingestion, loyalty double-entry ledger, and GST reporting:

```powershell
# From C:\Users\kavya\.gemini\antigravity\scratch\nastroblu-crm
npm test
# Or using agy-node:
agy-node --test backend/tests/auth.test.js backend/tests/customers.test.js backend/tests/pos.test.js backend/tests/orders.test.js backend/tests/inventory.test.js backend/tests/loyalty.test.js backend/tests/reports.test.js
```

### 2. Seed the Database
Initialize the SQLite WAL database with authentic Nastro Blu categories, cold-pressed oils, Bilona A2 ghee, staff profiles, and Hyderabad customers:

```powershell
npm run seed
# Or:
agy-node backend/src/db/seed.js
```

### 3. Start the Platform
Launch the API server and responsive UI:

```powershell
npm start
# Or:
agy-node backend/src/server.js
```

Open your browser to:
👉 **`http://localhost:3000`**

---

## 👥 Staff Credentials (RBAC Matrix)

| Role | Email | Password | Allowed Capabilities |
|---|---|---|---|
| **Business Owner (Super Admin)** | `owner@nastroblu.in` | `admin123` | Full access to all business metrics, staff, settings, GST exports. |
| **Store Manager** | `manager@nastroblu.in` | `manager123` | Counter POS, Customer 360, Order pipeline updates, WhatsApp dispatch. |
| **POS Cashier** | `cashier@nastroblu.in` | `cashier123` | Fast counter billing, customer phone lookup, invoice generation. |
| **Marketing Specialist** | `marketing@nastroblu.in` | `mkt123` | Customer segmentation, WhatsApp broadcasts, retention triggers. |
| **Inventory Controller** | `inventory@nastroblu.in` | `inv123` | Batch tracking, stock adjustments with reason logging, low stock monitoring. |

---

## 🔌 Storefront Webhook Integration (for nastroblu.in)

When a customer checks out on `nastroblu.in`, post the order payload to:
`POST /api/v1/integrations/storefront/orders`

### Sample Request:
```bash
curl -X POST http://localhost:3000/api/v1/integrations/storefront/orders \
  -H "Content-Type: application/json" \
  -d '{
    "idempotency_key": "cart_tx_20261120_8819",
    "storefront_order_id": "WB-1092",
    "customer_phone": "+919849012345",
    "customer_name": "Dr. Srinivas Rao",
    "customer_email": "srinivas.rao@gmail.com",
    "channel": "ONLINE_WEB",
    "payment_method": "UPI",
    "items": [
      { "sku": "NB-GHEE-A2-1L", "quantity": 1, "unit_price": 2200 },
      { "sku": "NB-OIL-GN-1L", "quantity": 2, "unit_price": 340 }
    ],
    "shipping_address": {
      "address": "Flat 402, Royal Residency, Habsiguda",
      "city": "Hyderabad",
      "pincode": "500007"
    }
  }'
```

---

## 💬 WhatsApp CRM & Marketing Platform (AiSensy-Inspired)

An enterprise-grade, omnichannel WhatsApp marketing and customer engagement engine integrated seamlessly into Nastro Blu CRM, powered directly by the **Meta WhatsApp Business Cloud API**.

### 📱 16 Dedicated WhatsApp CRM Submenus

1. **WhatsApp Overview:** 12 live database-driven KPI cards (Total Contacts, Active Conversations, Sent/Delivered/Read metrics, Conversion Funnel, Attributed Revenue, Meta Messaging Costs) and SVG trend charts.
2. **Live Chat / Shared Inbox:** Full 3-column team inbox featuring conversation filtering (Open, Pending, Resolved, Unassigned), real-time message stream with status ticks (sent, delivered, read), rich media attachments, canned replies, internal team notes, AI reply drafting, and right-column Customer 360° drawer (order history, loyalty points, cart context).
3. **Contacts & Segments:** Contact management with E.164 phone normalization, CSV import/export, CRM sync, opt-in/opt-out consent logging, and smart audience segments (VIP, Returning, New, At-Risk, Inactive).
4. **Campaign Manager:** Campaign pipeline (All, Drafts, Scheduled, Running, Completed) with full 6-step creation wizard (Details → Audience Selection → Approved Template → Follow-up Journey → Meta Cost Estimation → Schedule & Launch).
5. **Broadcast Campaigns:** Bulk messaging engine with batch scheduling, delivery throttling (30 msgs/sec), duplicate send prevention, and live dispatch progress.
6. **WhatsApp Templates:** Meta pre-approved template manager covering Marketing, Utility, and Authentication categories with live mobile mockup preview.
7. **Automation & Journeys:** Visual multi-node workflow builder with triggers (Cart Abandoned, Order Placed, Dispatch Update), conditional wait delays, tag management, and quiet-hours enforcement.
8. **Chatbot Flow Builder & Simulator:** Multi-turn decision tree builder with a live interactive WhatsApp Chatbot Sandbox to test customer flows (Order Tracking, Store Menu, Special Offers, Human Agent Handoff).
9. **AI WhatsApp Agent:** Intelligent assistant leveraging Nastro Blu's authentic product catalog to compose customer replies, summarize long chat threads, and generate high-converting promotional copy.
10. **WhatsApp Catalog:** Meta Commerce Manager integration syncing products, stock units, and direct storefront links on [nastroblu.in](https://nastroblu.in/).
11. **Click-to-WhatsApp Ads:** Ads manager tracking Instagram/Facebook CTWA campaigns, inbound lead sources, customer acquisition costs, and Return on Ad Spend (ROAS).
12. **Lead Management:** Visual sales pipeline (New, In Conversation, Quote Sent, Won, Lost) tracking high-value B2B/wholesale orders and corporate gifting deals.
13. **WhatsApp Forms / Flows:** Meta native interactive forms for in-chat inquiries, corporate hampers, and customer reviews.
14. **Campaign Analytics:** Deep-dive reporting on delivery rates, read rates, click-through rates (CTR), orders generated, and conversation costs.
15. **Agent Performance:** Shared inbox team scoreboard measuring first-response time (FRT), resolution speed, customer satisfaction (CSAT), and total chats handled.
16. **WhatsApp Settings:** WABA credentials configuration (WABA ID, Phone ID, Access Token, Webhook Secret), Webhook verification endpoint (`hub.challenge`), and Meta Official India Rate card.

---

### 💰 Meta Official WhatsApp Business API Rates (India)

| Conversation Category | Meta Cloud API Rate (India) | Notes |
|---|---|---|
| **Marketing** | **₹0.7846** per conversation | Promotional offers, festive hampers, product launches |
| **Utility** | **₹0.1150** per conversation | Order confirmations, dispatch updates, digital receipts |
| **Authentication** | **₹0.1150** per conversation | OTP codes and account security verifications |
| **Service (Customer-Initiated)** | **FREE** (First 1,000 / month), then **₹0.29** | Inbound customer support inquiries (24-hour window) |

---

### 🗄️ Relational Database Architecture (21 WhatsApp Tables)

The WhatsApp CRM engine is backed by 21 interconnected relational tables in SQLite (WAL mode):
- `whatsapp_accounts` - WABA account profiles and health metrics
- `whatsapp_contacts` - Customer profiles with normalized E.164 phone numbers
- `whatsapp_contact_consents` - Explicit opt-in/opt-out consent audit trail
- `whatsapp_conversations` - Active and archived chat sessions with status & assignments
- `whatsapp_chat_messages` - Message records with bidirectional metadata & status
- `whatsapp_message_status_events` - Granular delivery timestamps (sent, delivered, read, failed)
- `whatsapp_agents` - Inbox agents with status, department, and active chat capacity
- `whatsapp_assignments` - Thread assignment history to staff members
- `whatsapp_templates` - Meta-approved message templates with variable slots
- `whatsapp_campaigns` - Broadcast and automated marketing campaigns
- `whatsapp_campaign_recipients` - Recipient-level delivery receipts and conversions
- `whatsapp_segments` - Dynamic and rule-based customer audiences
- `whatsapp_automation_flows` - Event-driven journey workflows
- `whatsapp_automation_runs` - Execution audit logs of automation journeys
- `whatsapp_chatbot_flows` - Visual chatbot decision trees
- `whatsapp_chatbot_sessions` - Multi-turn conversational state tracker
- `whatsapp_catalog_syncs` - WhatsApp Commerce catalog items and sync history
- `whatsapp_ad_leads` - Click-to-WhatsApp inbound ad leads and conversion tracking
- `whatsapp_webhook_events` - Inbound Meta webhook raw payload logs
- `whatsapp_usage_costs` - Granular per-message Meta cost accounting
- `whatsapp_audit_logs` - Staff action auditing and security logs

---

## 🐳 Hostinger VPS Production Deployment

Detailed step-by-step instructions for deploying to Hostinger VPS with Docker Compose, Nginx reverse proxy, and Let's Encrypt SSL certificates are provided in:
📄 `deploy/hostinger_deploy.md`
#   c r m  
 #   c r m  
 