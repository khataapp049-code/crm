// Authentication & RBAC Unit Tests
const test = require('node:test');
const assert = require('node:assert');
const { hashPassword, verifyPassword, signToken, verifyToken } = require('../src/middleware/auth');
const { hasPermission, ROLES } = require('../src/middleware/rbac');

test('Auth: Password hashing produces valid salt:hash and verifies accurately', () => {
  const password = 'SuperSecretPassword123!';
  const hashed = hashPassword(password);
  
  assert.ok(hashed.includes(':'), 'Hash must contain salt delimiter');
  assert.strictEqual(verifyPassword(password, hashed), true, 'Valid password must verify');
  assert.strictEqual(verifyPassword('WrongPassword', hashed), false, 'Incorrect password must fail');
});

test('Auth: JWT token generation and verification', () => {
  const payload = { id: 'usr_123', email: 'owner@nastroblu.in', role: 'SUPER_ADMIN' };
  const token = signToken(payload, '1h');
  
  assert.ok(token, 'Token must be generated');
  assert.strictEqual(token.split('.').length, 3, 'JWT must have 3 segments');

  const decoded = verifyToken(token);
  assert.strictEqual(decoded.id, payload.id);
  assert.strictEqual(decoded.email, payload.email);
  assert.strictEqual(decoded.role, payload.role);
});

test('Auth: RBAC permissions matrix enforcement', () => {
  // SUPER_ADMIN has wildcard access
  assert.strictEqual(hasPermission(ROLES.SUPER_ADMIN, 'reports:read'), true);
  assert.strictEqual(hasPermission(ROLES.SUPER_ADMIN, 'staff:write'), true);

  // CASHIER can do POS and Orders but NOT staff management or inventory adjustments
  assert.strictEqual(hasPermission(ROLES.CASHIER, 'pos:write'), true);
  assert.strictEqual(hasPermission(ROLES.CASHIER, 'orders:read'), true);
  assert.strictEqual(hasPermission(ROLES.CASHIER, 'staff:write'), false);
  assert.strictEqual(hasPermission(ROLES.CASHIER, 'inventory:write'), false);

  // INVENTORY_MANAGER can adjust stock but not dispatch marketing campaigns
  assert.strictEqual(hasPermission(ROLES.INVENTORY_MANAGER, 'inventory:write'), true);
  assert.strictEqual(hasPermission(ROLES.INVENTORY_MANAGER, 'campaigns:write'), false);
});
