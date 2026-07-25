"use server";

import { revalidatePath } from "next/cache";
import { and, eq, isNull } from "drizzle-orm";
import { getDb, notifications } from "@mydocsecure/database";
import { requireUser } from "@/server/auth";

export async function markNotificationsReadAction(): Promise<void> {
  const user = await requireUser();
  if (!user.companyId) return;
  const db = await getDb();
  await db
    .update(notifications)
    .set({ readAt: new Date() })
    .where(and(eq(notifications.companyId, user.companyId), isNull(notifications.readAt)));
  revalidatePath("/dashboard");
}
