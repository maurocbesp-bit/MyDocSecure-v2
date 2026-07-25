"use server";

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { eq } from "drizzle-orm";
import {
  getDb,
  users,
  companies,
  subscriptions,
  verifyPassword,
  hashPassword,
} from "@mydocsecure/database";
import {
  loginSchema,
  registerSchema,
  LOCALE_COOKIE,
  isLocale,
  type Locale,
} from "@mydocsecure/shared";
import { createSession, destroySession } from "@/server/auth";
import { logAudit } from "@/server/audit";

export type FormState = { error?: string } | null;

export async function loginAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { error: "login.error" };

  const db = await getDb();
  const [user] = await db.select().from(users).where(eq(users.email, parsed.data.email)).limit(1);

  if (!user || user.status !== "active") return { error: "login.error" };
  const ok = await verifyPassword(parsed.data.password, user.passwordHash);
  if (!ok) return { error: "login.error" };

  await createSession(user.id);
  await db.update(users).set({ lastLoginAt: new Date() }).where(eq(users.id, user.id));
  await logAudit({
    companyId: user.companyId,
    actorType: "user",
    actorId: user.id,
    actorName: user.name,
    action: "auth.login",
    entity: "user",
    entityId: user.id,
  });
  redirect("/dashboard");
}

export async function registerAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = registerSchema.safeParse({
    companyName: formData.get("companyName"),
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { error: "register.error" };

  const db = await getDb();
  const [existing] = await db.select().from(users).where(eq(users.email, parsed.data.email)).limit(1);
  if (existing) return { error: "register.error" };

  const slug =
    parsed.data.companyName
      .toLowerCase()
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")
      .slice(0, 100) +
    "-" +
    Math.random().toString(36).slice(2, 8);

  // Onboarding (docs/02-MULTI_TENANT): empresa → admin inicial → configurações padrão
  const [company] = await db
    .insert(companies)
    .values({ name: parsed.data.companyName, slug, plan: "basic" })
    .returning();

  await db.insert(subscriptions).values({ companyId: company.id, plan: "basic", status: "trialing" });

  const [user] = await db
    .insert(users)
    .values({
      companyId: company.id,
      email: parsed.data.email,
      name: parsed.data.name,
      passwordHash: await hashPassword(parsed.data.password),
      role: "company_admin",
      status: "active",
    })
    .returning();

  await createSession(user.id);
  await logAudit({
    companyId: company.id,
    actorType: "user",
    actorId: user.id,
    actorName: user.name,
    action: "company.registered",
    entity: "company",
    entityId: company.id,
    metadata: { companyName: company.name },
  });
  redirect("/dashboard");
}

export async function logoutAction() {
  await destroySession();
  redirect("/login");
}

export async function setLocaleAction(locale: Locale) {
  if (!isLocale(locale)) return;
  const store = await cookies();
  store.set(LOCALE_COOKIE, locale, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
}
