import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { getDb, companies } from "@mydocsecure/database";
import { clientFieldsConfigSchema } from "@mydocsecure/shared";
import { requireTenantUser } from "@/server/auth";
import { ClientFieldsForm } from "./ClientFieldsForm";

export default async function ClientFieldsPage() {
  const user = await requireTenantUser().catch(() => null);
  if (!user?.companyId) notFound();

  const db = await getDb();
  const company = await db.query.companies.findFirst({
    where: eq(companies.id, user.companyId),
  });
  if (!company) notFound();

  const config = clientFieldsConfigSchema.parse(company.clientFieldsConfig);
  return <ClientFieldsForm initialConfig={config} />;
}
