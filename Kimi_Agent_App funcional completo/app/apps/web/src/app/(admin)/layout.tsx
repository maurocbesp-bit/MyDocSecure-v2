import { desc, eq } from "drizzle-orm";
import { getDb, notifications } from "@mydocsecure/database";
import { requireUser } from "@/server/auth";
import { Sidebar, MobileNav } from "@/components/Sidebar";
import { Topbar, type TopbarNotification } from "@/components/Topbar";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();

  let items: TopbarNotification[] = [];
  if (user.companyId) {
    const db = await getDb();
    const rows = await db
      .select()
      .from(notifications)
      .where(eq(notifications.companyId, user.companyId))
      .orderBy(desc(notifications.createdAt))
      .limit(20);
    items = rows.map((n) => ({
      id: n.id,
      title: n.title,
      body: n.body,
      caseId: n.caseId,
      read: n.readAt !== null,
      createdAt: n.createdAt.toISOString(),
    }));
  }

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar user={user} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar notifications={items} />
        <main className="flex-1 px-4 pb-24 pt-6 sm:px-6 lg:pb-10">{children}</main>
      </div>
      <MobileNav user={user} />
    </div>
  );
}
