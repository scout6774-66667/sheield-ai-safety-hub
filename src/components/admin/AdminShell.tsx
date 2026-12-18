import React, { useState, useEffect, useRef, useMemo } from "react";
import { Link } from "@tanstack/react-router";
import { globalAdminSearch } from "@/lib/admin-operations.server";
import {
  Shield,
  Users,
  Siren,
  Newspaper,
  AlertTriangle,
  MessageSquareHeart,
  Cpu,
  BarChart3,
  Settings,
  ShieldAlert,
  History,
  Menu,
  X,
  Search,
  Bell,
  LogOut,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Lock,
  ChevronRight as BreadcrumbSep,
} from "lucide-react";
import logoImg from "@/assets/logo.png";
import type { AdminSectionId, AdminSessionUser } from "@/lib/admin-types";
import { AdminPermission, formatRoleLabel, hasAdminPermission } from "@/lib/admin-rbac";

export interface AdminNavItem {
  id: AdminSectionId;
  label: string;
  description: string;
  group: "Command" | "Operations" | "Governance" | "Platform";
  icon: React.ComponentType<{ className?: string }>;
  permission: AdminPermission;
  badgeCount?: number;
}

const ADMIN_NAV_ITEMS: AdminNavItem[] = [
  {
    id: "overview",
    label: "Overview",
    description: "Real-time institutional telemetry, KPIs, and operational activity feed",
    group: "Command",
    icon: Shield,
    permission: "overview:read",
  },
  {
    id: "emergency",
    label: "Emergency Operations",
    description: "Active SOS dispatch lifecycle, operator assignment, and Journey Guardian",
    group: "Command",
    icon: Siren,
    permission: "emergency:read",
  },
  {
    id: "news-incidents",
    label: "News & Incidents",
    description: "Ingested news incident moderation, geocoding verification, and provenance",
    group: "Operations",
    icon: Newspaper,
    permission: "incidents:read",
  },
  {
    id: "citizen-reports",
    label: "Citizen Reports",
    description: "Crowdsourced safety report verification, spam protection, and lifecycle",
    group: "Operations",
    icon: AlertTriangle,
    permission: "reports:read",
  },
  {
    id: "community",
    label: "Community Management",
    description: "Her Community member approvals, posts, circles, and abuse moderation",
    group: "Operations",
    icon: MessageSquareHeart,
    permission: "community:read",
  },
  {
    id: "users",
    label: "Users & Roles",
    description: "Account governance, verification, suspension, and RBAC permission control",
    group: "Governance",
    icon: Users,
    permission: "users:read",
  },
  {
    id: "ml",
    label: "Datasets & ML",
    description: "Dataset registry, model evaluation metrics, training runs, and governance",
    group: "Governance",
    icon: Cpu,
    permission: "ml:read",
  },
  {
    id: "analytics",
    label: "Analytics & Reports",
    description: "Institutional trends, geographic safety insights, and CSV/PDF exports",
    group: "Governance",
    icon: BarChart3,
    permission: "analytics:read",
  },
  {
    id: "config",
    label: "System Configuration",
    description: "Platform settings, provider readiness, thresholds, and feature controls",
    group: "Platform",
    icon: Settings,
    permission: "config:read",
  },
  {
    id: "security",
    label: "Security Center",
    description: "Authentication history, active sessions, rate limits, and security alerts",
    group: "Platform",
    icon: ShieldAlert,
    permission: "security:read",
  },
  {
    id: "audit",
    label: "Audit Logs",
    description: "Tamper-resistant administrative action ledger with search and export",
    group: "Platform",
    icon: History,
    permission: "audit:read",
  },
];

interface NotificationItem {
  id: string;
  label: string;
  count: number;
  targetSection: AdminSectionId;
  tone: "danger" | "warning" | "info";
}

interface AdminShellProps {
  adminUser: AdminSessionUser;
  activeSection: AdminSectionId;
  onSelectSection: (section: AdminSectionId) => void;
  onLogout: () => void;
  globalSearch: string;
  onGlobalSearchChange: (q: string) => void;
  notifications: NotificationItem[];
  children: React.ReactNode;
}

export const AdminShell: React.FC<AdminShellProps> = ({
  adminUser,
  activeSection,
  onSelectSection,
  onLogout,
  globalSearch,
  onGlobalSearchChange,
  notifications,
  children,
}) => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchResults, setSearchResults] = useState<
    Array<{
      id: string;
      type: string;
      title: string;
      subtitle: string;
      badge: string;
      targetSection: AdminSectionId;
    }>
  >([]);
  const [searching, setSearching] = useState(false);
  const [activeResultIdx, setActiveResultIdx] = useState(0);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const searchBoxRef = useRef<HTMLDivElement>(null);

  const visibleNavItems = useMemo(
    () =>
      ADMIN_NAV_ITEMS.filter((item) =>
        hasAdminPermission(adminUser.role, item.permission, adminUser.customPermissions),
      ),
    [adminUser.role, adminUser.customPermissions],
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const q = globalSearch.trim();
    if (q.length < 2) {
      setSearchResults([]);
      setSearching(false);
      return;
    }

    const moduleMatches = visibleNavItems
      .filter(
        (m) => m.label.toLowerCase().includes(q.toLowerCase()) || m.id.includes(q.toLowerCase()),
      )
      .slice(0, 3)
      .map((m) => ({
        id: `mod-${m.id}`,
        type: "MODULE",
        title: m.label,
        subtitle: m.description,
        badge: m.group,
        targetSection: m.id,
      }));

    let cancelled = false;
    setSearching(true);
    const timer = setTimeout(async () => {
      try {
        const dbMatches = await globalAdminSearch({ data: { query: q } });
        if (!cancelled) {
          setSearchResults([...moduleMatches, ...(dbMatches as any[])]);
          setActiveResultIdx(0);
        }
      } catch {
        if (!cancelled) setSearchResults(moduleMatches);
      } finally {
        if (!cancelled) setSearching(false);
      }
    }, 220);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [globalSearch, visibleNavItems]);

  const activeItem =
    visibleNavItems.find((i) => i.id === activeSection) ||
    ADMIN_NAV_ITEMS.find((i) => i.id === activeSection) ||
    ADMIN_NAV_ITEMS[0];

  const totalPendingAlerts = notifications.reduce((sum, n) => sum + n.count, 0);

  const groups: AdminNavItem["group"][] = ["Command", "Operations", "Governance", "Platform"];

  const handleNavClick = (id: AdminSectionId) => {
    onSelectSection(id);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#FFF9F6] text-[#302139] flex flex-col font-sans antialiased">
      {/* Sticky Top Institutional Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#6D2E5B]/12 px-4 lg:px-6 h-16 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="lg:hidden p-2 rounded-xl border border-[#6D2E5B]/15 text-[#6D2E5B] hover:bg-[#FFF9F6] cursor-pointer"
            aria-label="Open navigation menu"
          >
            <Menu className="h-5 w-5" />
          </button>

          <Link
            to="/dashboard"
            className="hidden sm:inline-flex p-2 rounded-xl bg-[#FFF9F6] border border-[#6D2E5B]/15 text-[#6D2E5B] hover:bg-[#6D2E5B]/5 transition shrink-0"
            title="Return to User Platform (admin session remains active)"
            aria-label="Return to User Platform"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>

          <div className="flex items-center gap-2.5 min-w-0">
            <img src={logoImg} alt="SHEield AI" className="h-8 w-8 object-contain shrink-0" />
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-serif font-bold text-base sm:text-lg text-[#302139] tracking-tight truncate">
                  SHEield AI
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-[#6D2E5B]/10 text-[#6D2E5B] border border-[#6D2E5B]/20 inline-flex items-center gap-1 shrink-0">
                  <Lock className="h-2.5 w-2.5" />
                  <span className="hidden xs:inline">Admin & Government Console</span>
                  <span className="xs:hidden">Admin</span>
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Center/Right Controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Global Search with Keyboard-Accessible Command Dropdown */}
          <div ref={searchBoxRef} className="hidden md:flex items-center relative w-64 lg:w-80">
            <Search className="h-3.5 w-3.5 absolute left-3 text-muted-foreground pointer-events-none" />
            <input
              ref={searchInputRef}
              type="search"
              value={globalSearch}
              onFocus={() => setSearchOpen(true)}
              onChange={(e) => {
                onGlobalSearchChange(e.target.value);
                setSearchOpen(true);
              }}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  setSearchOpen(false);
                } else if (e.key === "ArrowDown") {
                  e.preventDefault();
                  setActiveResultIdx((i) => Math.min(searchResults.length - 1, i + 1));
                } else if (e.key === "ArrowUp") {
                  e.preventDefault();
                  setActiveResultIdx((i) => Math.max(0, i - 1));
                } else if (e.key === "Enter" && searchResults[activeResultIdx]) {
                  e.preventDefault();
                  onSelectSection(searchResults[activeResultIdx].targetSection);
                  setSearchOpen(false);
                }
              }}
              placeholder="Search users, SOS, reports... (⌘K)"
              aria-label="Global portal search"
              aria-expanded={searchOpen && globalSearch.trim().length >= 2}
              className="w-full pl-9 pr-8 py-1.5 rounded-xl border border-[#6D2E5B]/15 bg-[#FFF9F6] text-xs focus:outline-none focus:ring-2 focus:ring-[#6D2E5B]/40"
            />
            {globalSearch && (
              <button
                type="button"
                onClick={() => {
                  onGlobalSearchChange("");
                  setSearchResults([]);
                  setSearchOpen(false);
                }}
                className="absolute right-2.5 text-gray-400 hover:text-gray-700 cursor-pointer"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}

            {searchOpen && globalSearch.trim().length >= 2 && (
              <div
                role="listbox"
                aria-label="Global search results"
                className="absolute left-0 right-0 top-full mt-2 bg-white rounded-2xl border border-[#6D2E5B]/15 shadow-xl p-2 z-50 max-h-96 overflow-y-auto"
              >
                {searching ? (
                  <div className="p-3 text-xs text-muted-foreground text-center">
                    Searching permitted records...
                  </div>
                ) : searchResults.length === 0 ? (
                  <div className="p-3 text-xs text-muted-foreground text-center">
                    No matching records found for &ldquo;{globalSearch}&rdquo;.
                  </div>
                ) : (
                  searchResults.map((res, idx) => (
                    <button
                      key={res.id}
                      type="button"
                      role="option"
                      aria-selected={idx === activeResultIdx}
                      onClick={() => {
                        onSelectSection(res.targetSection);
                        setSearchOpen(false);
                      }}
                      className={`w-full text-left px-3 py-2 rounded-xl flex items-center justify-between gap-2 text-xs transition cursor-pointer ${
                        idx === activeResultIdx ? "bg-[#FFF9F6]" : "hover:bg-gray-50"
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="font-bold text-[#302139] truncate">{res.title}</div>
                        <div className="text-[11px] text-muted-foreground truncate">
                          {res.subtitle}
                        </div>
                      </div>
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-bold uppercase bg-[#6D2E5B]/10 text-[#6D2E5B] shrink-0">
                        {res.type}
                      </span>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>

          {/* Notification Center */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setNotifOpen((p) => !p)}
              className="relative p-2 rounded-xl border border-[#6D2E5B]/15 bg-white hover:bg-[#FFF9F6] text-[#302139] cursor-pointer transition"
              aria-label="Operational Notifications"
            >
              <Bell className="h-4 w-4 text-[#6D2E5B]" />
              {totalPendingAlerts > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-700 text-white text-[10px] font-bold flex items-center justify-center">
                  {totalPendingAlerts > 99 ? "99+" : totalPendingAlerts}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl border border-[#6D2E5B]/15 shadow-lg p-4 z-50">
                <div className="flex items-center justify-between pb-2 border-b border-gray-100">
                  <span className="text-xs font-bold text-[#302139]">
                    Operational Attention Queue
                  </span>
                  <button
                    type="button"
                    onClick={() => setNotifOpen(false)}
                    className="text-gray-400 hover:text-gray-700 cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="mt-2 space-y-2">
                  {notifications.length === 0 ? (
                    <p className="text-xs text-muted-foreground py-3 text-center">
                      No pending operational queues.
                    </p>
                  ) : (
                    notifications.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => {
                          onSelectSection(n.targetSection);
                          setNotifOpen(false);
                        }}
                        className="w-full text-left p-2.5 rounded-xl hover:bg-[#FFF9F6] border border-gray-100 flex items-center justify-between transition cursor-pointer"
                      >
                        <span className="text-xs font-medium text-[#302139]">{n.label}</span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            n.tone === "danger"
                              ? "bg-rose-100 text-rose-700"
                              : n.tone === "warning"
                                ? "bg-amber-100 text-amber-800"
                                : "bg-[#6D2E5B]/10 text-[#6D2E5B]"
                          }`}
                        >
                          {n.count}
                        </span>
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Admin Profile & Role */}
          <div className="hidden sm:flex items-center gap-2.5 pl-2 border-l border-gray-200">
            <div className="h-8 w-8 rounded-xl bg-[#6D2E5B] text-white text-xs font-bold flex items-center justify-center shrink-0">
              {(adminUser.fullName || adminUser.email || "A").charAt(0).toUpperCase()}
            </div>
            <div className="leading-tight">
              <div className="text-xs font-bold text-[#302139] max-w-[130px] truncate">
                {adminUser.fullName || adminUser.email}
              </div>
              <div className="text-[10px] font-semibold text-[#6D2E5B]">
                {formatRoleLabel(adminUser.role)}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="px-3 py-1.5 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold transition inline-flex items-center gap-1.5 cursor-pointer shrink-0"
            title="Sign out of Admin Console"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </header>

      <div className="flex flex-1 min-w-0">
        {/* Desktop Collapsible Sidebar */}
        <aside
          className={`hidden lg:flex flex-col bg-white border-r border-[#6D2E5B]/10 shrink-0 transition-all duration-200 ${
            sidebarCollapsed ? "w-[72px]" : "w-64"
          }`}
        >
          <div className="flex-1 overflow-y-auto py-4 px-3 space-y-5">
            {groups.map((group) => {
              const items = visibleNavItems.filter((i) => i.group === group);
              if (items.length === 0) return null;
              return (
                <div key={group}>
                  {!sidebarCollapsed && (
                    <div className="px-3 mb-1.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                      {group}
                    </div>
                  )}
                  <nav className="space-y-1" aria-label={`${group} navigation`}>
                    {items.map((item) => {
                      const Icon = item.icon;
                      const isActive = activeSection === item.id;
                      const badge = notifications.find((n) => n.targetSection === item.id)?.count;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => handleNavClick(item.id)}
                          title={sidebarCollapsed ? item.label : undefined}
                          className={`w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                            isActive
                              ? "bg-[#6D2E5B] text-white shadow-xs"
                              : "text-[#302139]/80 hover:bg-[#FFF9F6] hover:text-[#6D2E5B]"
                          }`}
                        >
                          <span className="flex items-center gap-2.5 min-w-0">
                            <Icon className="h-4 w-4 shrink-0" />
                            {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                          </span>
                          {!sidebarCollapsed && badge && badge > 0 ? (
                            <span
                              className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                                isActive ? "bg-white/20 text-white" : "bg-rose-100 text-rose-700"
                              }`}
                            >
                              {badge}
                            </span>
                          ) : null}
                        </button>
                      );
                    })}
                  </nav>
                </div>
              );
            })}
          </div>

          <div className="p-3 border-t border-gray-100">
            <button
              type="button"
              onClick={() => setSidebarCollapsed((c) => !c)}
              className="w-full flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-semibold text-muted-foreground hover:bg-[#FFF9F6] hover:text-[#6D2E5B] cursor-pointer"
              aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {sidebarCollapsed ? (
                <ChevronRight className="h-4 w-4" />
              ) : (
                <>
                  <ChevronLeft className="h-4 w-4" />
                  <span>Collapse Sidebar</span>
                </>
              )}
            </button>
          </div>
        </aside>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-black/40"
              onClick={() => setMobileMenuOpen(false)}
              aria-hidden="true"
            />
            <div className="relative w-72 max-w-[85vw] bg-white h-full shadow-xl flex flex-col z-10">
              <div className="p-4 border-b border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <img src={logoImg} alt="SHEield AI" className="h-7 w-7 object-contain" />
                  <div>
                    <div className="font-serif font-bold text-sm text-[#302139]">SHEield AI</div>
                    <div className="text-[10px] font-bold text-[#6D2E5B] uppercase">
                      Admin Console
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 cursor-pointer"
                  aria-label="Close navigation menu"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="p-3 border-b border-gray-100">
                <div className="relative">
                  <Search className="h-3.5 w-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="search"
                    value={globalSearch}
                    onChange={(e) => onGlobalSearchChange(e.target.value)}
                    placeholder="Filter current view..."
                    className="w-full pl-8 pr-3 py-2 rounded-xl border border-gray-200 bg-[#FFF9F6] text-xs"
                  />
                </div>
              </div>
              <div className="flex-1 overflow-y-auto p-3 space-y-4">
                {groups.map((group) => {
                  const items = visibleNavItems.filter((i) => i.group === group);
                  if (items.length === 0) return null;
                  return (
                    <div key={group}>
                      <div className="px-2 mb-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                        {group}
                      </div>
                      <div className="space-y-1">
                        {items.map((item) => {
                          const Icon = item.icon;
                          const isActive = activeSection === item.id;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => handleNavClick(item.id)}
                              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold cursor-pointer ${
                                isActive
                                  ? "bg-[#6D2E5B] text-white"
                                  : "text-[#302139] hover:bg-[#FFF9F6]"
                              }`}
                            >
                              <Icon className="h-4 w-4 shrink-0" />
                              <span>{item.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Main Workspace */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 max-w-[1600px] w-full mx-auto">
          {/* Breadcrumbs & Page Title Header */}
          <div className="mb-6 pb-4 border-b border-[#6D2E5B]/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <nav
                aria-label="Breadcrumb"
                className="flex items-center gap-1.5 text-[11px] font-semibold text-muted-foreground mb-1"
              >
                <span>Admin Console</span>
                <BreadcrumbSep className="h-3 w-3" />
                <span>{activeItem.group}</span>
                <BreadcrumbSep className="h-3 w-3" />
                <span className="text-[#6D2E5B]">{activeItem.label}</span>
              </nav>
              <h1 className="font-serif font-bold text-xl sm:text-2xl text-[#302139] tracking-tight">
                {activeItem.label}
              </h1>
              <p className="text-xs text-muted-foreground mt-0.5">{activeItem.description}</p>
            </div>
          </div>

          {children}
        </main>
      </div>
    </div>
  );
};
