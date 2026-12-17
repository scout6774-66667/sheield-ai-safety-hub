import test from "node:test";
import assert from "node:assert/strict";
import {
  hasAdminPermission,
  isAdminPortalRole,
  getPermissionsForRole,
  formatRoleLabel,
} from "../admin-rbac.ts";

test("Admin RBAC - isAdminPortalRole accepts institutional roles and rejects USER", () => {
  assert.equal(isAdminPortalRole("ADMIN"), true);
  assert.equal(isAdminPortalRole("SUPER_ADMIN"), true);
  assert.equal(isAdminPortalRole("GOVERNMENT_OFFICIAL"), true);
  assert.equal(isAdminPortalRole("EMERGENCY_OPERATOR"), true);
  assert.equal(isAdminPortalRole("INCIDENT_MODERATOR"), true);
  assert.equal(isAdminPortalRole("DATA_ML_ADMIN"), true);
  assert.equal(isAdminPortalRole("COMMUNITY_MODERATOR"), true);
  assert.equal(isAdminPortalRole("AUDITOR"), true);
  assert.equal(isAdminPortalRole("USER"), false);
  assert.equal(isAdminPortalRole(null), false);
});

test("Admin RBAC - AUDITOR is strictly read-only", () => {
  assert.equal(hasAdminPermission("AUDITOR", "audit:read"), true);
  assert.equal(hasAdminPermission("AUDITOR", "security:read"), true);
  assert.equal(hasAdminPermission("AUDITOR", "users:roles"), false);
  assert.equal(hasAdminPermission("AUDITOR", "config:write"), false);
  assert.equal(hasAdminPermission("AUDITOR", "emergency:operate"), false);
});

test("Admin RBAC - EMERGENCY_OPERATOR can operate SOS but cannot modify roles or config", () => {
  assert.equal(hasAdminPermission("EMERGENCY_OPERATOR", "emergency:read"), true);
  assert.equal(hasAdminPermission("EMERGENCY_OPERATOR", "emergency:operate"), true);
  assert.equal(hasAdminPermission("EMERGENCY_OPERATOR", "users:roles"), false);
  assert.equal(hasAdminPermission("EMERGENCY_OPERATOR", "config:write"), false);
});

test("Admin RBAC - custom permissions merge safely and ignore unknown keys", () => {
  const perms = getPermissionsForRole("AUDITOR", ["ml:operate", "nonexistent:perm"]);
  assert.equal(perms.includes("ml:operate"), true);
  assert.equal(perms.includes("nonexistent:perm" as any), false);
});

test("Admin RBAC - formatRoleLabel returns human-readable institutional labels", () => {
  assert.equal(formatRoleLabel("SUPER_ADMIN"), "Super Administrator");
  assert.equal(formatRoleLabel("EMERGENCY_OPERATOR"), "Emergency Operator");
  assert.equal(formatRoleLabel("AUDITOR"), "Read-Only Auditor");
});
