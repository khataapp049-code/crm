// Role-Based Access Control (RBAC) Definitions and Middleware
const ROLES = {
  SUPER_ADMIN: 'SUPER_ADMIN',
  STORE_MANAGER: 'STORE_MANAGER',
  CASHIER: 'CASHIER',
  MARKETING_MANAGER: 'MARKETING_MANAGER',
  INVENTORY_MANAGER: 'INVENTORY_MANAGER'
};

// Hierarchy and Permission Matrix
const ROLE_PERMISSIONS = {
  SUPER_ADMIN: ['*'], // Full access to all business metrics, staff, settings
  STORE_MANAGER: [
    'customers:read', 'customers:write',
    'orders:read', 'orders:write', 'orders:status',
    'pos:read', 'pos:write',
    'products:read', 'products:write',
    'inventory:read', 'inventory:write',
    'campaigns:read', 'campaigns:write',
    'loyalty:read', 'loyalty:write',
    'reports:read',
    'staff:read'
  ],
  CASHIER: [
    'customers:read', 'customers:write',
    'orders:read', 'orders:write',
    'pos:read', 'pos:write',
    'products:read',
    'loyalty:read', 'loyalty:write'
  ],
  MARKETING_MANAGER: [
    'customers:read',
    'campaigns:read', 'campaigns:write',
    'whatsapp:read', 'whatsapp:write',
    'loyalty:read', 'loyalty:write',
    'reports:read'
  ],
  INVENTORY_MANAGER: [
    'products:read', 'products:write',
    'inventory:read', 'inventory:write',
    'orders:read',
    'reports:read'
  ]
};

function hasPermission(role, requiredPermission) {
  if (!role || !ROLE_PERMISSIONS[role]) return false;
  const permissions = ROLE_PERMISSIONS[role];
  if (permissions.includes('*')) return true;
  return permissions.includes(requiredPermission);
}

function requirePermission(requiredPermission) {
  return function (req, res, next) {
    if (!req.user) {
      res.statusCode = 401;
      res.setHeader('Content-Type', 'application/json');
      return res.end(JSON.stringify({ error: 'Unauthorized: User authentication required' }));
    }

    if (!hasPermission(req.user.role, requiredPermission)) {
      res.statusCode = 403;
      res.setHeader('Content-Type', 'application/json');
      return res.end(JSON.stringify({ 
        error: `Forbidden: Insufficient privileges. Required: '${requiredPermission}'` 
      }));
    }

    if (next) next();
  };
}

module.exports = {
  ROLES,
  ROLE_PERMISSIONS,
  hasPermission,
  requirePermission
};
