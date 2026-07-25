import { notFound } from "next/navigation";
import Link from "next/link";
import { eq } from "drizzle-orm";
import { getDb, clients, companies } from "@mydocsecure/database";
import { clientFieldsConfigSchema } from "@mydocsecure/shared";
import { requireTenantUser } from "@/server/auth";
import { ClientForm } from "./ClientForm";

interface PageProps {
  searchParams: Promise<{ duplicate?: string }>;
}

export default async function NewClientPage({ searchParams }: PageProps) {
  const user = await requireTenantUser().catch(() => null);
  if (!user?.companyId) notFound();

  const db = await getDb();
  const company = await db.query.companies.findFirst({
    where: eq(companies.id, user.companyId),
  });
  if (!company) notFound();

  const config = clientFieldsConfigSchema.parse(company.clientFieldsConfig);

  const params = await searchParams;
  let initialData = undefined;
  if (params.duplicate) {
    const client = await db.query.clients.findFirst({
      where: eq(clients.id, params.duplicate),
    });
    if (client && client.companyId === user.companyId) {
      initialData = {
        ...client,
        name: `${client.name} (copia)`,
        email: "",
        customFields: (client.customFields as Record<string, string>) ?? {},
      };
    }
  }

  return (
    <div className="space-y-6">
      <nav className="text-sm text-slate-500">
        <Link href="/dashboard" className="hover:text-primary-600">
          Panel
        </Link>
        <span className="mx-2">&gt;</span>
        <Link href="/clients" className="hover:text-primary-600">
          Clientes
        </Link>
        <span className="mx-2">&gt;</span>
        <span className="text-slate-900">Nuevo cliente</span>
      </nav>

      <div className="text-center">
        <h1 className="text-2xl font-semibold text-slate-900">Nuevo cliente</h1>
        <p className="mt-1 text-slate-600">
          Completa la información básica. Puedes añadir más detalles más adelante.
        </p>
      </div>

      <ClientForm config={config} initialData={initialData} />
    </div>
  );
}
