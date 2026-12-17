import React, { useState, useEffect, useCallback } from "react";
import {
  Search,
  RefreshCw,
  UserCheck,
  Ban,
  CheckCircle2,
  Shield,
  Eye,
  KeyRound,
  X,
  Clock,
} from "lucide-react";
import { toast } from "sonner";
import { getAdminUsers, updateUserRole } from "@/lib/admin.server";
import { getAdminUserDetail, manageAdminUserAccount } from "@/lib/admin-operations.server";
import { ALL_ASSIGNABLE_ROLES, formatRoleLabel, hasAdminPermission } from "@/lib/admin-rbac";
import type { AdminSessionUser } from "@/lib/admin-types";
import { AdminEmptyState, AdminLoadingSkeleton, ConfirmActionDialog, StatusPill } from "./AdminUi";

interface AdminUsersViewProps {
  currentAdmin: AdminSessionUser;
  globalSearch: string;
}

export const AdminUsersView: React.FC<AdminUsersViewProps> = ({ currentAdmin, globalSearch }) => {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [detailData, setDetailData] = useState<any>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const [confirmState, setConfirmState] = useState<{
    open: boolean;
    title: string;
    description: string;
    requireReason?: boolean;
    variant?: "danger" | "primary";
    onConfirm: (reason?: string) => Promise<void>;
  } | null>(null);
  const [actionBusy, setActionBusy] = useState(false);

  const canWrite = hasAdminPermission(
    currentAdmin.role,
    "users:write",
    currentAdmin.customPermissions,
  );
  const canAssignRoles = hasAdminPermission(
    currentAdmin.role,
    "users:roles",
    currentAdmin.customPermissions,
  );

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const effectiveSearch = search.trim() || globalSearch.trim() || undefined;
      const data = await getAdminUsers({
        data: {
          search: effectiveSearch,
          role: roleFilter,
          status: statusFilter,
        },
      });
      setUsers(data);
    } catch (err: any) {
      toast.error(err.message || "Failed to load users.");
    } finally {
      setLoading(false);
    }
  }, [search, globalSearch, roleFilter, statusFilter]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const openUserDetail = async (userId: string) => {
    setSelectedUserId(userId);
    setDetailLoading(true);
    try {
      const res = await getAdminUserDetail({ data: { userId } });
      setDetailData(res);
    } catch (err: any) {
      toast.error(err.message || "Failed to load user details.");
      setSelectedUserId(null);
    } finally {
      setDetailLoading(false);
    }
  };

  const handleRoleChange = (targetUser: any, newRole: string) => {
    if (targetUser.id === currentAdmin.id) {
      toast.error("Security Policy: You cannot modify your own role.");
      return;
    }
    setConfirmState({
      open: true,
      title: "Confirm Role Assignment",
      description: `Change role for ${targetUser.full_name} (${targetUser.email || targetUser.id}) from ${targetUser.role} to ${newRole}? This action is recorded in the Security & Audit logs.`,
      variant: "primary",
      onConfirm: async () => {
        await updateUserRole({ data: { targetUserId: targetUser.id, role: newRole } });
        toast.success(`Role updated to ${formatRoleLabel(newRole)}.`);
        await loadUsers();
        if (selectedUserId === targetUser.id) openUserDetail(targetUser.id);
      },
    });
  };

  const handleAccountAction = (
    targetUser: any,
    action: "VERIFY" | "UNVERIFY" | "SUSPEND" | "ACTIVATE" | "REVOKE_SESSIONS",
  ) => {
    const titles: Record<string, string> = {
      VERIFY: "Verify User Account",
      UNVERIFY: "Remove Verification Status",
      SUSPEND: "Suspend User Account",
      ACTIVATE: "Reactivate User Account",
      REVOKE_SESSIONS: "Revoke All Active Sessions",
    };
    setConfirmState({
      open: true,
      title: titles[action],
      description:
        action === "SUSPEND"
          ? `Suspending ${targetUser.full_name} will immediately revoke active sessions and block sign-in.`
          : action === "REVOKE_SESSIONS"
            ? `Invalidate all active login sessions for ${targetUser.full_name}?`
            : `Proceed with ${titles[action].toLowerCase()} for ${targetUser.full_name}?`,
      requireReason: action === "SUSPEND",
      variant: action === "SUSPEND" || action === "REVOKE_SESSIONS" ? "danger" : "primary",
      onConfirm: async (reason) => {
        await manageAdminUserAccount({
          data: { targetUserId: targetUser.id, action, reason },
        });
        toast.success("Account governance action applied.");
        await loadUsers();
        if (selectedUserId === targetUser.id) openUserDetail(targetUser.id);
      },
    });
  };

  if (loading && users.length === 0) return <AdminLoadingSkeleton rows={6} />;

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="bg-white rounded-2xl border border-[#6D2E5B]/10 p-4 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-[240px]">
          <div className="relative flex-1 max-w-sm min-w-[200px]">
            <Search className="h-3.5 w-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, email, phone, city..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#6D2E5B]/15 bg-[#FFF9F6] text-xs focus:outline-none focus:ring-2 focus:ring-[#6D2E5B]/40"
            />
          </div>

          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-[#6D2E5B]/15 bg-white text-xs font-semibold"
            aria-label="Filter by role"
          >
            <option value="ALL">All Roles</option>
            {ALL_ASSIGNABLE_ROLES.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-[#6D2E5B]/15 bg-white text-xs font-semibold"
            aria-label="Filter by status"
          >
            <option value="ALL">All Statuses</option>
            <option value="VERIFIED">Verified</option>
            <option value="UNVERIFIED">Unverified</option>
            <option value="ACTIVE">Active</option>
            <option value="SUSPENDED">Suspended</option>
          </select>
        </div>

        <button
          type="button"
          onClick={loadUsers}
          className="px-3.5 py-2 rounded-xl border border-[#6D2E5B]/20 bg-white hover:bg-[#FFF9F6] text-[#6D2E5B] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh
        </button>
      </div>

      {/* Users Table */}
      {users.length === 0 ? (
        <AdminEmptyState
          title="No matching user accounts"
          description="Try adjusting your search query, role filter, or account status filter."
        />
      ) : (
        <div className="bg-white rounded-2xl border border-[#6D2E5B]/10 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FFF9F6] border-b border-[#6D2E5B]/10 text-muted-foreground uppercase text-[10px] font-bold">
                <tr>
                  <th className="p-4">User Identity</th>
                  <th className="p-4">Role</th>
                  <th className="p-4">Account Status</th>
                  <th className="p-4">Activity</th>
                  <th className="p-4">Last Login / Joined</th>
                  <th className="p-4 text-right">Governance Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {users.map((u) => {
                  const isSelf = u.id === currentAdmin.id;
                  return (
                    <tr key={u.id} className="hover:bg-[#FFF9F6]/60 transition">
                      <td className="p-4">
                        <div className="font-bold text-[#302139]">{u.full_name}</div>
                        <div className="text-[11px] text-muted-foreground">
                          {u.email || u.phone || "No contact"}
                        </div>
                        {u.address_city && (
                          <div className="text-[10px] text-gray-500">
                            {u.address_city}
                            {u.address_state ? `, ${u.address_state}` : ""}
                          </div>
                        )}
                      </td>
                      <td className="p-4">
                        {canAssignRoles && !isSelf ? (
                          <select
                            value={u.role}
                            onChange={(e) => handleRoleChange(u, e.target.value)}
                            className="border border-[#6D2E5B]/20 rounded-xl px-2.5 py-1 text-[11px] bg-white font-bold text-[#302139] cursor-pointer"
                            aria-label={`Role for ${u.full_name}`}
                          >
                            {ALL_ASSIGNABLE_ROLES.map((r) => (
                              <option key={r.value} value={r.value}>
                                {r.label}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <StatusPill
                            label={formatRoleLabel(u.role)}
                            tone={u.role === "USER" ? "neutral" : "plum"}
                          />
                        )}
                      </td>
                      <td className="p-4">
                        <div className="flex flex-wrap gap-1.5">
                          {u.is_suspended ? (
                            <StatusPill label="Suspended" tone="danger" />
                          ) : (
                            <StatusPill label="Active" tone="success" />
                          )}
                          {u.is_verified ? (
                            <StatusPill label="Verified" tone="info" />
                          ) : (
                            <StatusPill label="Unverified" tone="neutral" />
                          )}
                        </div>
                      </td>
                      <td className="p-4 text-[11px] text-muted-foreground">
                        <div>
                          {u._count?.community_reports || 0} reports • {u._count?.sos_alerts || 0}{" "}
                          SOS
                        </div>
                        <div>{u._count?.journeys || 0} journeys</div>
                      </td>
                      <td className="p-4 text-[11px] text-muted-foreground">
                        <div>
                          Last:{" "}
                          {u.last_login_at
                            ? new Date(u.last_login_at).toLocaleDateString()
                            : "Never"}
                        </div>
                        <div>Joined: {new Date(u.created_at).toLocaleDateString()}</div>
                      </td>
                      <td className="p-4 text-right">
                        <div className="inline-flex items-center gap-1.5 flex-wrap justify-end">
                          <button
                            type="button"
                            onClick={() => openUserDetail(u.id)}
                            className="px-2.5 py-1 rounded-lg border border-gray-200 hover:bg-gray-50 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Eye className="h-3 w-3" /> Profile
                          </button>
                          {canWrite && (
                            <>
                              <button
                                type="button"
                                onClick={() =>
                                  handleAccountAction(u, u.is_verified ? "UNVERIFY" : "VERIFY")
                                }
                                className="px-2.5 py-1 rounded-lg border border-[#6D2E5B]/20 text-[#6D2E5B] hover:bg-[#6D2E5B]/5 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                              >
                                <UserCheck className="h-3 w-3" />
                                {u.is_verified ? "Unverify" : "Verify"}
                              </button>
                              {!isSelf && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleAccountAction(u, u.is_suspended ? "ACTIVATE" : "SUSPEND")
                                  }
                                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer ${
                                    u.is_suspended
                                      ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                      : "bg-rose-50 text-rose-700 border border-rose-200"
                                  }`}
                                >
                                  {u.is_suspended ? (
                                    <>
                                      <CheckCircle2 className="h-3 w-3" /> Activate
                                    </>
                                  ) : (
                                    <>
                                      <Ban className="h-3 w-3" /> Suspend
                                    </>
                                  )}
                                </button>
                              )}
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* User Detail Modal / Drawer */}
      {selectedUserId && (
        <div
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex justify-end"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white w-full max-w-xl h-full overflow-y-auto p-6 shadow-2xl flex flex-col gap-5">
            <div className="flex items-center justify-between border-b border-gray-100 pb-4">
              <div>
                <h3 className="font-serif font-bold text-lg text-[#302139]">
                  User Profile & Governance
                </h3>
                <p className="text-xs text-muted-foreground">
                  Account activity, login history, and session controls
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedUserId(null)}
                className="p-2 rounded-xl hover:bg-gray-100 cursor-pointer"
                aria-label="Close user profile"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {detailLoading || !detailData ? (
              <AdminLoadingSkeleton rows={4} />
            ) : (
              <div className="space-y-5 text-xs">
                <div className="bg-[#FFF9F6] rounded-2xl border border-[#6D2E5B]/15 p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-[#302139]">
                      {detailData.user.full_name}
                    </span>
                    <StatusPill label={formatRoleLabel(detailData.user.role)} tone="plum" />
                  </div>
                  <div className="text-muted-foreground">
                    Email: {detailData.user.email || "—"} • Phone: {detailData.user.phone || "—"}
                  </div>
                  <div className="text-muted-foreground">
                    Auth Provider: {detailData.user.auth_provider || "email"} • Active Sessions:{" "}
                    <strong>{detailData.activeSessionsCount}</strong>
                  </div>
                  {detailData.user.is_suspended && (
                    <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800">
                      <strong>Suspended:</strong> {detailData.user.suspended_reason || "No reason"}
                    </div>
                  )}
                </div>

                {canWrite && (
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => handleAccountAction(detailData.user, "REVOKE_SESSIONS")}
                      className="px-3 py-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <KeyRound className="h-3.5 w-3.5" /> Revoke Active Sessions
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleAccountAction(
                          detailData.user,
                          detailData.user.is_verified ? "UNVERIFY" : "VERIFY",
                        )
                      }
                      className="px-3 py-2 rounded-xl bg-[#FFF9F6] border border-[#6D2E5B]/20 text-[#6D2E5B] font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Shield className="h-3.5 w-3.5" />
                      {detailData.user.is_verified ? "Mark Unverified" : "Verify Account"}
                    </button>
                  </div>
                )}

                <div>
                  <h4 className="font-bold text-[#302139] mb-2 flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-[#6D2E5B]" /> Recent Login History
                  </h4>
                  {detailData.loginHistory.length === 0 ? (
                    <p className="text-muted-foreground">No login history entries recorded.</p>
                  ) : (
                    <div className="space-y-1.5">
                      {detailData.loginHistory.map((lh: any) => (
                        <div
                          key={lh.id}
                          className="p-2.5 rounded-xl border border-gray-100 flex items-center justify-between"
                        >
                          <div>
                            <span className="font-semibold">
                              {lh.device || "Web"} • {lh.browser || "Browser"}
                            </span>
                            <span className="block text-[10px] text-muted-foreground">
                              IP: {lh.ip_address || "Unavailable"} • {lh.location || "Unknown"}
                            </span>
                          </div>
                          <span className="text-[10px] text-muted-foreground">
                            {new Date(lh.login_time).toLocaleString()}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {confirmState && (
        <ConfirmActionDialog
          open={confirmState.open}
          title={confirmState.title}
          description={confirmState.description}
          requireReason={confirmState.requireReason}
          variant={confirmState.variant}
          loading={actionBusy}
          onCancel={() => setConfirmState(null)}
          onConfirm={async (reason) => {
            setActionBusy(true);
            try {
              await confirmState.onConfirm(reason);
              setConfirmState(null);
            } catch (err: any) {
              toast.error(err.message || "Operation failed.");
            } finally {
              setActionBusy(false);
            }
          }}
        />
      )}
    </div>
  );
};
