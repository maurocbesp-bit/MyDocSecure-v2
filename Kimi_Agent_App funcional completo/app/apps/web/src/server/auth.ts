import "server-only";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { eq, and, gt, isNull } from "drizzle-orm";
import {
  getDb,
  sessions,
  users,
  hashToken,
  generateToken,
  type User,
} from "@mydocsecure/database";
import {
  SESSION_COOKIE,
  SESSION_DAYS,
  ROLE_PERMISSIONS,
  type Permission,
  type SessionUser,
} from "@mydocsecure/shared";

// Middleware de tenant (docs/02-architecture/04-BACKEND):
// validar sessão → identificar companyId → injetar no contexto.

export async function createSession(userId: string, ip?: string, userAgent?: string) {
  const db = await getDb();
  const token = generateToken(32);
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 86400000);
  await db.insert(sessions).values({
    userId,
    tokenHash: hashToken(token),
    expiresAt,
    ip: ip ?? null,
    userAgent: userAgent ?? null,
  });
  const hdrs = await headers();
  const isHttps =
    hdrs.get("x-forwarded-proto") === "https" ||
    (process.env.APP_BASE_URL ?? "").startsWith("https://");
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: isHttps,
    sameSite: "lax",
    expires: expiresAt,
    path: "/",
  });
}

export async function destroySession() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) {
    const db = await getDb();
    await db.delete(sessions).where(eq(sessions.tokenHash, hashToken(token)));
  }
  store.delete(SESSION_COOKIE);
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const db = await getDb();
  const rows = await db
    .select({ user: users, session: sessions })
    .from(sessions)
    .innerJoin(users, eq(sessions.userId, users.id))
    .where(and(eq(sessions.tokenHash, hashToken(token)), gt(sessions.expiresAt, new Date())))
    .limit(1);

  const row = rows[0];
  if (!row || row.user.status !== "active") return null;

  const u: User = row.user;
  return {
    id: u.id,
    companyId: u.companyId,
    email: u.email,
    name: u.name,
    role: u.role as SessionUser["role"],
    isSuperAdmin: u.role === "super_admin",
  };
}

export async function requireUser(): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  return user;
}

export async function requireTenantUser(): Promise<SessionUser> {
  const user = await requireUser();
  if (!user.companyId) redirect("/dashboard"); // super admin não é tenant
  return user;
}

export function can(user: SessionUser, permission: Permission): boolean {
  return ROLE_PERMISSIONS[user.role]?.includes(permission) ?? false;
}

export async function requirePermission(permission: Permission): Promise<SessionUser> {
  const user = await requireUser();
  if (!can(user, permission)) redirect("/dashboard");
  return user;
}

export async function requireCompany(user: SessionUser): Promise<string> {
  if (!user.companyId) redirect("/dashboard");
  return user.companyId;
}

export { isNull };
