export type AdminRole =
  | "SUPER_ADMIN"
  | "ADMIN"
  | "SYSTEM_ADMIN"
  | "GOVERNMENT"
  | "GOVERNMENT_OFFICIAL"
  | "INCIDENT_MODERATOR"
  | "EMERGENCY_OPERATOR"
  | "DATA_ML_ADMIN"
  | "COMMUNITY_MODERATOR"
  | "AUDITOR"
  | "MODERATOR"
  | "USER";

export type AdminPermission =
  | "overview:read"
  | "users:read"
  | "users:write"
  | "users:roles"
  | "emergency:read"
  | "emergency:operate"
  | "incidents:read"
  | "incidents:moderate"
  | "reports:read"
  | "reports:moderate"
  | "community:read"
  | "community:moderate"
  | "ml:read"
  | "ml:operate"
  | "analytics:read"
  | "analytics:export"
  | "config:read"
  | "config:write"
  | "security:read"
  | "security:write"
  | "audit:read"
  | "audit:export";

export const ADMIN_PORTAL_ROLES: AdminRole[] = [
  "SUPER_ADMIN",
  "ADMIN",
  "SYSTEM_ADMIN",
  "GOVERNMENT",
  "GOVERNMENT_OFFICIAL",
  "INCIDENT_MODERATOR",
  "EMERGENCY_OPERATOR",
  "DATA_ML_ADMIN",
  "COMMUNITY_MODERATOR",
  "AUDITOR",
];

export const ALL_ASSIGNABLE_ROLES: { value: AdminRole; label: string; description: string }[] = [
  {
    value: "SUPER_ADMIN",
    label: "Super Administrator",
    description: "Unrestricted institutional governance, role assignment, and security controls",
  },
  {
    value: "ADMIN",
    label: "Administrator",
    description: "Full administrative access across all operational modules",
  },
  {
    value: "SYSTEM_ADMIN",
    label: "System Administrator",
    description: "Platform configuration, security center, ML operations, and user management",
  },
  {
    value: "GOVERNMENT_OFFICIAL",
    label: "Government Official",
    description:
      "Read-only oversight, emergency monitoring, analytics, and verified incident review",
  },
  {
    value: "GOVERNMENT",
    label: "Government (Legacy)",
    description: "Institutional oversight and analytics access",
  },
  {
    value: "EMERGENCY_OPERATOR",
    label: "Emergency Operator",
    description: "SOS dispatch lifecycle management, operator assignment, and escalation",
  },
  {
    value: "INCIDENT_MODERATOR",
    label: "Incident Moderator",
    description: "News incident review, geocoding confirmation, and citizen report verification",
  },
  {
    value: "DATA_ML_ADMIN",
    label: "Data & ML Administrator",
    description:
      "Dataset governance, model retraining, evaluation metrics, and deployment controls",
  },
  {
    value: "COMMUNITY_MODERATOR",
    label: "Community Moderator",
    description: "Her Community member approvals, post moderation, and abuse reporting",
  },
  {
    value: "AUDITOR",
    label: "Read-Only Auditor",
    description: "Read-only inspection of audit logs, security events, and compliance analytics",
  },
  {
    value: "USER",
    label: "Standard User",
    description: "Standard citizen safety platform user without administrative console access",
  },
];

const ALL_PERMISSIONS: AdminPermission[] = [
  "overview:read",
  "users:read",
  "users:write",
  "users:roles",
  "emergency:read",
  "emergency:operate",
  "incidents:read",
  "incidents:moderate",
  "reports:read",
  "reports:moderate",
  "community:read",
  "community:moderate",
  "ml:read",
  "ml:operate",
  "analytics:read",
  "analytics:export",
  "config:read",
  "config:write",
  "security:read",
  "security:write",
  "audit:read",
  "audit:export",
];

export const ROLE_PERMISSIONS: Record<AdminRole, AdminPermission[]> = {
  SUPER_ADMIN: ALL_PERMISSIONS,
  ADMIN: ALL_PERMISSIONS,
  SYSTEM_ADMIN: [
    "overview:read",
    "users:read",
    "users:write",
    "users:roles",
    "emergency:read",
    "incidents:read",
    "reports:read",
    "community:read",
    "ml:read",
    "ml:operate",
    "analytics:read",
    "analytics:export",
    "config:read",
    "config:write",
    "security:read",
    "security:write",
    "audit:read",
    "audit:export",
  ],
  GOVERNMENT: [
    "overview:read",
    "users:read",
    "emergency:read",
    "incidents:read",
    "incidents:moderate",
    "reports:read",
    "reports:moderate",
    "community:read",
    "ml:read",
    "analytics:read",
    "analytics:export",
    "audit:read",
  ],
  GOVERNMENT_OFFICIAL: [
    "overview:read",
    "users:read",
    "emergency:read",
    "incidents:read",
    "reports:read",
    "community:read",
    "ml:read",
    "analytics:read",
    "analytics:export",
    "security:read",
    "audit:read",
    "audit:export",
  ],
  EMERGENCY_OPERATOR: [
    "overview:read",
    "emergency:read",
    "emergency:operate",
    "reports:read",
    "incidents:read",
    "analytics:read",
    "audit:read",
  ],
  INCIDENT_MODERATOR: [
    "overview:read",
    "incidents:read",
    "incidents:moderate",
    "reports:read",
    "reports:moderate",
    "analytics:read",
    "audit:read",
  ],
  DATA_ML_ADMIN: [
    "overview:read",
    "ml:read",
    "ml:operate",
    "analytics:read",
    "analytics:export",
    "audit:read",
  ],
  COMMUNITY_MODERATOR: [
    "overview:read",
    "community:read",
    "community:moderate",
    "reports:read",
    "audit:read",
  ],
  AUDITOR: [
    "overview:read",
    "users:read",
    "emergency:read",
    "incidents:read",
    "reports:read",
    "community:read",
    "ml:read",
    "analytics:read",
    "analytics:export",
    "config:read",
    "security:read",
    "audit:read",
    "audit:export",
  ],
  MODERATOR: ["overview:read", "community:read", "community:moderate", "reports:read"],
  USER: [],
};

export function isAdminPortalRole(role?: string | null): boolean {
  if (!role) return false;
  return (ADMIN_PORTAL_ROLES as string[]).includes(role.toUpperCase());
}

export function getPermissionsForRole(
  role?: string | null,
  customPermissions?: string[] | null,
): AdminPermission[] {
  const normalized = (role || "USER").toUpperCase() as AdminRole;
  const base = ROLE_PERMISSIONS[normalized] || [];
  if (!Array.isArray(customPermissions) || customPermissions.length === 0) {
    return base;
  }
  const merged = new Set<AdminPermission>(base);
  for (const perm of customPermissions) {
    if ((ALL_PERMISSIONS as string[]).includes(perm)) {
      merged.add(perm as AdminPermission);
    }
  }
  return Array.from(merged);
}

export function hasAdminPermission(
  role: string | null | undefined,
  permission: AdminPermission,
  customPermissions?: string[] | null,
): boolean {
  return getPermissionsForRole(role, customPermissions).includes(permission);
}

export function formatRoleLabel(role?: string | null): string {
  const found = ALL_ASSIGNABLE_ROLES.find((r) => r.value === role);
  return found ? found.label : role || "Unknown";
}
