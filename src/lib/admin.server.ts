import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const adminLoginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

export const loginAdmin = createServerFn({ method: "POST" })
  .validator((d: { email: string; password: string }) => adminLoginSchema.parse(d))
  .handler(async ({ data }) => {
    const { executeAdminLogin } = await import("./admin-impl.server.ts");
    return executeAdminLogin(data);
  });

export const logoutAdmin = createServerFn({ method: "POST" }).handler(async () => {
  const { executeAdminLogout } = await import("./admin-impl.server.ts");
  return executeAdminLogout();
});

export const getCurrentAdminUser = createServerFn({ method: "GET" }).handler(async () => {
  const { getCurrentAdminUser: getAdmin } = await import("./admin-impl.server.ts");
  return getAdmin();
});

export const getAdminOverview = createServerFn({ method: "POST" })
  .validator(
    (d?: { preset?: "24h" | "7d" | "30d" | "custom"; startDate?: string; endDate?: string }) =>
      d || {},
  )
  .handler(async ({ data }) => {
    const { getCurrentAdminUser: getAdmin, executeGetAdminOverview } =
      await import("./admin-impl.server.ts");
    const auth = await getAdmin();
    if (!auth.user) throw new Error("Unauthorized: Valid administrator session required.");
    return executeGetAdminOverview(auth.user.id, data);
  });

export const getAdminUsers = createServerFn({ method: "POST" })
  .validator((d?: { search?: string; role?: string; status?: string }) => d || {})
  .handler(async ({ data }) => {
    const { getCurrentAdminUser: getAdmin, executeGetAdminUsers } =
      await import("./admin-impl.server.ts");
    const auth = await getAdmin();
    if (!auth.user) throw new Error("Unauthorized: Valid administrator session required.");
    return executeGetAdminUsers(auth.user.id, data);
  });

export const updateUserRole = createServerFn({ method: "POST" })
  .validator((d: { targetUserId: string; role: string; customPermissions?: string[] }) => d)
  .handler(async ({ data }) => {
    const { getCurrentAdminUser: getAdmin, executeUpdateUserRole } =
      await import("./admin-impl.server.ts");
    const auth = await getAdmin();
    if (!auth.user) throw new Error("Unauthorized: Valid administrator session required.");
    return executeUpdateUserRole(
      auth.user.id,
      data.targetUserId,
      data.role,
      data.customPermissions,
    );
  });

export const getAdminIncidents = createServerFn({ method: "POST" })
  .validator((d: { status?: string }) => d)
  .handler(async ({ data }) => {
    const { getCurrentAdminUser: getAdmin, executeGetAdminIncidents } =
      await import("./admin-impl.server.ts");
    const auth = await getAdmin();
    if (!auth.user) throw new Error("Unauthorized: Valid administrator session required.");
    return executeGetAdminIncidents(auth.user.id, data?.status);
  });

export const moderateIncident = createServerFn({ method: "POST" })
  .validator(
    (d: {
      reportId: string;
      status: "VERIFIED" | "RESOLVED" | "REJECTED" | "UNDER_REVIEW";
      notes?: string;
    }) => d,
  )
  .handler(async ({ data }) => {
    const { getCurrentAdminUser: getAdmin, executeModerateIncident } =
      await import("./admin-impl.server.ts");
    const auth = await getAdmin();
    if (!auth.user) throw new Error("Unauthorized: Valid administrator session required.");
    return executeModerateIncident(auth.user.id, data.reportId, data.status, data.notes);
  });

export const getAdminMlData = createServerFn({ method: "GET" }).handler(async () => {
  const { getCurrentAdminUser: getAdmin, executeGetAdminDatasetsAndMetrics } =
    await import("./admin-impl.server.ts");
  const auth = await getAdmin();
  if (!auth.user) throw new Error("Unauthorized: Valid administrator session required.");
  return executeGetAdminDatasetsAndMetrics(auth.user.id);
});

export const triggerRetrain = createServerFn({ method: "POST" }).handler(async () => {
  const { getCurrentAdminUser: getAdmin, executeTriggerRetrainPipeline } =
    await import("./admin-impl.server.ts");
  const auth = await getAdmin();
  if (!auth.user) throw new Error("Unauthorized: Valid administrator session required.");
  return executeTriggerRetrainPipeline(auth.user.id);
});
