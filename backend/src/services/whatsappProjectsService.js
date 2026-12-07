// WhatsApp Projects Management Service - Fully SQLite Persistent
const { query, queryOne, execute, transaction } = require('../db');
const crypto = require('node:crypto');

// Ensure SQLite table exists
execute(`
  CREATE TABLE IF NOT EXISTS whatsapp_projects (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    type TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Active',
    created_on TEXT NOT NULL,
    last_updated TEXT NOT NULL,
    icon TEXT DEFAULT 'folder',
    description TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  )
`);

// Seed default projects if table is empty
const projectCountRow = queryOne('SELECT count(*) as count FROM whatsapp_projects');
if (!projectCountRow || projectCountRow.count === 0) {
  const seedProjects = [
    {
      id: 'proj_ai_agent_01',
      name: 'Nastro Blu AI Assistant',
      type: 'AI Agent',
      status: 'Active',
      created_on: 'Mar 10, 2026',
      last_updated: 'Mar 30, 2026',
      icon: 'bot',
      description: 'Autonomous 24/7 sales & support assistant on WhatsApp.'
    },
    {
      id: 'proj_camp_festive',
      name: 'Pure Bilona Ghee & Wood-Pressed Oils Campaign',
      type: 'Campaign',
      status: 'Active',
      created_on: 'Mar 10, 2026',
      last_updated: 'Mar 30, 2026',
      icon: 'megaphone',
      description: 'Targeted broadcast showcasing farm-direct Bilona A2 Ghee & Mara Chekku cold-pressed oils.'
    },
    {
      id: 'proj_journey_cart',
      name: 'Abandoned Cart Journey',
      type: 'Journey',
      status: 'Active',
      created_on: 'Mar 10, 2026',
      last_updated: 'Mar 30, 2026',
      icon: 'git-merge',
      description: 'Multi-step recovery flow with personalized discount incentives.'
    },
    {
      id: 'proj_broadcast_new',
      name: 'New Arrival Broadcast',
      type: 'Broadcast',
      status: 'Completed',
      created_on: 'Mar 10, 2026',
      last_updated: 'Mar 30, 2026',
      icon: 'radio',
      description: 'One-time blast to VIP repeat buyers in Hyderabad.'
    },
    {
      id: 'proj_ai_support',
      name: 'Customer Support Concierge',
      type: 'AI Agent',
      status: 'Active',
      created_on: 'Mar 12, 2026',
      last_updated: 'Mar 28, 2026',
      icon: 'bot',
      description: 'Handles order status tracking, sizing queries, and store locations.'
    },
    {
      id: 'proj_camp_privilege',
      name: 'VIP Privilege Club Broadcast',
      type: 'Campaign',
      status: 'Completed',
      created_on: 'Mar 15, 2026',
      last_updated: 'Mar 25, 2026',
      icon: 'megaphone',
      description: 'Exclusive preview invitation sent to top 200 high-LTV patrons.'
    },
    {
      id: 'proj_journey_reorder',
      name: 'Post-Purchase Reorder Journey',
      type: 'Journey',
      status: 'Active',
      created_on: 'Mar 18, 2026',
      last_updated: 'Mar 29, 2026',
      icon: 'git-merge',
      description: 'Automated 30-day replenishment and loyalty reward check-in.'
    }
  ];

  for (const p of seedProjects) {
    execute(`
      INSERT OR IGNORE INTO whatsapp_projects (id, name, type, status, created_on, last_updated, icon, description)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `, [p.id, p.name, p.type, p.status, p.created_on, p.last_updated, p.icon, p.description]);
  }
}

function listProjects(filterType = 'ALL') {
  let sql = 'SELECT * FROM whatsapp_projects WHERE 1=1';
  const params = [];

  if (filterType && filterType !== 'ALL') {
    if (filterType === 'AI_AGENTS') {
      sql += " AND type = 'AI Agent'";
    } else if (filterType === 'CAMPAIGNS') {
      sql += " AND (type = 'Campaign' OR type = 'Broadcast')";
    } else if (filterType === 'JOURNEYS') {
      sql += " AND type = 'Journey'";
    }
  }

  sql += ' ORDER BY created_at DESC';
  const projects = query(sql, params);

  const allProjects = query('SELECT type FROM whatsapp_projects');
  const counts = {
    all: allProjects.length,
    ai_agents: allProjects.filter(p => p.type === 'AI Agent').length,
    campaigns: allProjects.filter(p => p.type === 'Campaign' || p.type === 'Broadcast').length,
    journeys: allProjects.filter(p => p.type === 'Journey').length
  };

  return { projects, counts };
}

function createProject(data) {
  const id = 'proj_' + crypto.randomUUID().slice(0, 8);
  const name = data.name || 'Untitled WhatsApp Project';
  const type = data.type || 'Campaign';
  const nowStr = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const icon = type === 'AI Agent' ? 'bot' : type === 'Journey' ? 'git-merge' : 'megaphone';
  const description = data.description || 'Custom Nastro Blu WhatsApp CRM automation project.';

  execute(`
    INSERT INTO whatsapp_projects (id, name, type, status, created_on, last_updated, icon, description)
    VALUES (?, ?, ?, 'Active', ?, ?, ?, ?)
  `, [id, name, type, nowStr, nowStr, icon, description]);

  return queryOne('SELECT * FROM whatsapp_projects WHERE id = ?', [id]);
}

module.exports = {
  listProjects,
  createProject
};
