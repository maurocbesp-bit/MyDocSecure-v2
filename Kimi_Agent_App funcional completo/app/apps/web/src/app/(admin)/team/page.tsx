import { and, asc, eq } from "drizzle-orm";
import { getDb, users } from "@mydocsecure/database";
import { requirePermission, requireCompany } from "@/server/auth";
import { getT } from "@/lib/locale";
import { InviteMemberButton, ToggleUserButton } from "@/components/TeamForms";

export const dynamic = "force-dynamic";

export default async function TeamPage() {
  const user = await requirePermission("users:manage");
  const companyId = await requireCompany(user);
  const { t } = await getT();

  const db = await getDb();
  const rows = await db
    .select()
    .from(users)
    .where(eq(users.companyId, companyId))
    .orderBy(asc(users.name));

  return (
    <div className="mx-auto max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{t("team.title")}</h1>
        <InviteMemberButton />
      </div>

      <div className="card mt-5 divide-y divide-slate-50">
        {rows.length <= 1 && (
          <p className="px-6 py-8 text-center text-sm text-slate-400">{t("team.empty")}</p>
        )}
        {rows.map((member) => (
          <div key={member.id} className="flex flex-wrap items-center gap-4 px-5 py-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100 text-sm font-semibold text-slate-600">
              {member.name.slice(0, 1).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium text-slate-900">{member.name}</p>
              <p className="truncate text-sm text-slate-400">{member.email}</p>
            </div>
            <span className="badge bg-primary-50 text-primary-700">{t(`roles.${member.role}`)}</span>
            <span
              className={`badge ${
                member.status === "active" ? "bg-success-50 text-success" : "bg-slate-100 text-slate-500"
              }`}
            >
              {t(`userStatus.${member.status}`)}
            </span>
            {member.id !== user.id && <ToggleUserButton userId={member.id} active={member.status === "active"} />}
          </div>
        ))}
      </div>
    </div>
  );
}
