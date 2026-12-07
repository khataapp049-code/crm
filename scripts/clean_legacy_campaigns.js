const { execute, query } = require('../backend/src/db');

console.log('Cleaning up legacy non-grocery project & campaign titles in database...');

// Update whatsapp_projects
execute(`
  UPDATE whatsapp_projects
  SET name = 'Diwali Sweets & Hamper Launch',
      description = 'Targeted broadcast showcasing handcrafted mithai, Bilona A2 Desi Cow Ghee and festive hampers.'
  WHERE name LIKE '%Saree%'
`);

execute(`
  UPDATE whatsapp_projects
  SET name = 'Festive Hampers & Sweets Campaign',
      description = 'Targeted broadcast showcasing traditional handcrafted sweets, Bilona A2 Ghee & festive corporate hampers.'
  WHERE id = 'proj_camp_festive' OR description LIKE '%sarees%'
`);

// Update whatsapp_campaigns
execute(`
  UPDATE whatsapp_campaigns
  SET name = 'Festive Sweets & Hampers'
  WHERE name LIKE '%Festive Collection%'
`);

console.log('✅ Updated all legacy projects and campaigns to Nastro Blu authentic food & hampers.');
