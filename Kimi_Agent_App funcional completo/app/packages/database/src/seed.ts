import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import type { Db } from "./client";
import {
  companies,
  users,
  clients,
  templates,
  templateItems,
  cases,
  caseItems,
  documents,
  documentVersions,
  portalTokens,
  messages,
  notifications,
  auditLogs,
  subscriptions,
  backups,
} from "./schema";
import { hashPassword, generateToken, hashToken, encryptToken } from "./crypto";
import { sql } from "drizzle-orm";
import { pathToFileURL } from "node:url";

const STORAGE_DIR = process.env.STORAGE_DIR ?? "./data/storage";

const DEMO_PDF = `%PDF-1.4
1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj
2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj
3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 612 792]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>endobj
4 0 obj<</Length 72>>stream
BT /F1 16 Tf 72 720 Td (MyDocSecure - documento de demonstracao) Tj ET
endstream endobj
5 0 obj<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>endobj
trailer<</Root 1 0 R>>
%%EOF`;

export async function seedIfEmpty(db: Db): Promise<boolean> {
  const result = await db.execute(sql`SELECT count(*)::int AS n FROM companies`);
  const rows = (result as unknown as { rows?: Array<{ n: number }> }).rows;
  const count = rows?.[0]?.n ?? 0;
  if (count > 0) return false;

  const now = new Date();
  const inDays = (d: number) => new Date(now.getTime() + d * 86400000);

  // ---- Super Admin da plataforma ----
  await db.insert(users).values({
    companyId: null,
    email: "admin@mydocsecure.dev",
    name: "Super Admin",
    passwordHash: await hashPassword("admin12345"),
    role: "super_admin",
    status: "active",
  });

  // ---- Empresa 1: Bufete Pérez ----
  const [company1] = await db
    .insert(companies)
    .values({
      name: "Bufete Pérez",
      slug: "bufete-perez",
      plan: "professional",
      primaryColor: "#1d4ed8",
      defaultDueDays: 15,
    })
    .returning();

  await db.insert(subscriptions).values({
    companyId: company1.id,
    plan: "professional",
    status: "active",
  });

  const [admin1] = await db
    .insert(users)
    .values({
      companyId: company1.id,
      email: "demo@bufeteperez.com",
      name: "Carlos Pérez",
      passwordHash: await hashPassword("demo12345"),
      role: "company_admin",
      status: "active",
    })
    .returning();

  await db.insert(users).values({
    companyId: company1.id,
    email: "ana@bufeteperez.com",
    name: "Ana Gómez",
    passwordHash: await hashPassword("demo12345"),
    role: "operator",
    status: "active",
  });

  // Templates
  const [tplLabor] = await db
    .insert(templates)
    .values({
      companyId: company1.id,
      name: "Processo Trabalhista",
      description: "Documentos para abertura de processo trabalhista.",
    })
    .returning();

  await db.insert(templateItems).values(
    ["CTPS", "Contracheque (últimos 3 meses)", "TRCT", "Documento de identidade"].map(
      (title, i) => ({ templateId: tplLabor.id, title, sortOrder: i })
    )
  );

  const [tplCompany] = await db
    .insert(templates)
    .values({
      companyId: company1.id,
      name: "Abertura de Empresa",
      description: "Documentos para constituição de empresa.",
    })
    .returning();

  await db.insert(templateItems).values(
    ["Contrato social", "CNPJ", "Identidade dos sócios"].map((title, i) => ({
      templateId: tplCompany.id,
      title,
      sortOrder: i,
    }))
  );

  const [tplTax] = await db
    .insert(templates)
    .values({
      companyId: company1.id,
      name: "Declaração Anual de Impostos",
      description: "Documentos fiscais anuais.",
    })
    .returning();

  await db.insert(templateItems).values(
    ["Informes de rendimentos", "Comprovantes de despesas dedutíveis", "Documento de identidade"].map(
      (title, i) => ({ templateId: tplTax.id, title, sortOrder: i })
    )
  );

  // Clientes
  const [maria] = await db
    .insert(clients)
    .values({
      companyId: company1.id,
      name: "María Silva",
      email: "maria.silva@example.com",
      phone: "+55 11 98888-1234",
    })
    .returning();

  const [joao] = await db
    .insert(clients)
    .values({
      companyId: company1.id,
      name: "João Pereira",
      email: "joao.pereira@example.com",
    })
    .returning();

  // Caso 1 — ativo, com um documento já enviado
  const [case1] = await db
    .insert(cases)
    .values({
      companyId: company1.id,
      clientId: maria.id,
      templateId: tplLabor.id,
      title: "Abertura de Processo Trabalhista — María Silva",
      message:
        "Olá María, precisamos destes documentos para dar entrada no seu processo. Pode enviar direto por este link, com total segurança.",
      status: "in_progress",
      dueDate: inDays(12),
      createdBy: admin1.id,
      createdByName: admin1.name,
    })
    .returning();

  const laborItems = await db
    .insert(caseItems)
    .values(
      ["CTPS", "Contracheque (últimos 3 meses)", "TRCT", "Documento de identidade"].map(
        (title, i) => ({ companyId: company1.id, caseId: case1.id, title, sortOrder: i })
      )
    )
    .returning();

  // Documento enviado por María (arquivo físico real no storage)
  const docFileName = `${crypto.randomUUID()}.pdf`;
  const relPath = path.join(company1.id, maria.id, case1.id, docFileName);
  const absPath = path.join(STORAGE_DIR, relPath);
  await mkdir(path.dirname(absPath), { recursive: true });
  await writeFile(absPath, DEMO_PDF, "utf8");
  const pdfSize = Buffer.byteLength(DEMO_PDF);

  const [doc1] = await db
    .insert(documents)
    .values({
      companyId: company1.id,
      caseId: case1.id,
      caseItemId: laborItems[0].id,
      clientId: maria.id,
      originalName: "ctps-maria-silva.pdf",
      storagePath: relPath,
      mimeType: "application/pdf",
      size: pdfSize,
      status: "sent",
      version: 1,
      uploadedByType: "client",
      uploadedByName: maria.name,
    })
    .returning();

  await db.insert(documentVersions).values({
    documentId: doc1.id,
    version: 1,
    storagePath: relPath,
    size: pdfSize,
    mimeType: "application/pdf",
    createdByName: maria.name,
  });

  // Magic link do caso 1
  const portalToken1 = generateToken(32);
  await db.insert(portalTokens).values({
    companyId: company1.id,
    caseId: case1.id,
    clientId: maria.id,
    tokenHash: hashToken(portalToken1),
    tokenEnc: encryptToken(portalToken1),
    expiresAt: inDays(30),
  });

  // Mensagens
  await db.insert(messages).values([
    {
      companyId: company1.id,
      caseId: case1.id,
      senderType: "user",
      senderId: admin1.id,
      senderName: admin1.name,
      body: "Olá María! Assim que tiver os documentos, pode subir por aqui. Qualquer dúvida, escreva por este canal.",
    },
    {
      companyId: company1.id,
      caseId: case1.id,
      senderType: "client",
      senderId: maria.id,
      senderName: maria.name,
      body: "Perfeito, Carlos. Já enviei a CTPS. Os contracheques envio amanhã.",
    },
  ]);

  // Caso 2 — rascunho
  const [case2] = await db
    .insert(cases)
    .values({
      companyId: company1.id,
      clientId: joao.id,
      templateId: tplTax.id,
      title: "Declaração Anual de Impostos — João Pereira",
      status: "draft",
      dueDate: inDays(30),
      createdBy: admin1.id,
      createdByName: admin1.name,
    })
    .returning();

  await db.insert(caseItems).values(
    ["Informes de rendimentos", "Comprovantes de despesas dedutíveis", "Documento de identidade"].map(
      (title, i) => ({ companyId: company1.id, caseId: case2.id, title, sortOrder: i })
    )
  );

  const portalToken2 = generateToken(32);
  await db.insert(portalTokens).values({
    companyId: company1.id,
    caseId: case2.id,
    clientId: joao.id,
    tokenHash: hashToken(portalToken2),
    tokenEnc: encryptToken(portalToken2),
    expiresAt: inDays(30),
  });

  // ---- Empresa 2: Gestoría López (prova de isolamento) ----
  const [company2] = await db
    .insert(companies)
    .values({
      name: "Gestoría López",
      slug: "gestoria-lopez",
      plan: "basic",
      primaryColor: "#059669",
    })
    .returning();

  await db.insert(subscriptions).values({
    companyId: company2.id,
    plan: "basic",
    status: "trialing",
  });

  const [admin2] = await db
    .insert(users)
    .values({
      companyId: company2.id,
      email: "laura@gestorialopez.com",
      name: "Laura López",
      passwordHash: await hashPassword("demo12345"),
      role: "company_admin",
      status: "active",
    })
    .returning();

  const [client2] = await db
    .insert(clients)
    .values({
      companyId: company2.id,
      name: "Pedro Ramírez",
      email: "pedro.ramirez@example.com",
    })
    .returning();

  const [case3] = await db
    .insert(cases)
    .values({
      companyId: company2.id,
      clientId: client2.id,
      title: "Alta de autônomo — Pedro Ramírez",
      status: "active",
      dueDate: inDays(10),
      createdBy: admin2.id,
      createdByName: admin2.name,
    })
    .returning();

  await db.insert(caseItems).values(
    ["DNI", "Comprovante de endereço"].map((title, i) => ({
      companyId: company2.id,
      caseId: case3.id,
      title,
      sortOrder: i,
    }))
  );

  const portalToken3 = generateToken(32);
  await db.insert(portalTokens).values({
    companyId: company2.id,
    caseId: case3.id,
    clientId: client2.id,
    tokenHash: hashToken(portalToken3),
    tokenEnc: encryptToken(portalToken3),
    expiresAt: inDays(30),
  });

  // Notificações
  await db.insert(notifications).values({
    companyId: company1.id,
    type: "document_uploaded",
    title: `${maria.name} enviou um documento`,
    body: "ctps-maria-silva.pdf — Abertura de Processo Trabalhista",
    caseId: case1.id,
  });

  // Auditoria inicial
  await db.insert(auditLogs).values([
    {
      companyId: company1.id,
      actorType: "user",
      actorId: admin1.id,
      actorName: admin1.name,
      action: "case.created",
      entity: "case",
      entityId: case1.id,
      metadata: { title: case1.title },
    },
    {
      companyId: company1.id,
      actorType: "client",
      actorId: maria.id,
      actorName: maria.name,
      action: "document.uploaded",
      entity: "document",
      entityId: doc1.id,
      metadata: { originalName: doc1.originalName },
    },
    {
      companyId: company2.id,
      actorType: "user",
      actorId: admin2.id,
      actorName: admin2.name,
      action: "case.created",
      entity: "case",
      entityId: case3.id,
      metadata: { title: case3.title },
    },
  ]);

  // Backup (Centro de Confiança)
  await db.insert(backups).values({ status: "ok" });

  console.log("Seed concluído:");
  console.log("  Super Admin: admin@mydocsecure.dev / admin12345");
  console.log("  Bufete Pérez: demo@bufeteperez.com / demo12345");
  console.log("  Gestoría López: laura@gestorialopez.com / demo12345");
  console.log(`  Portal María: /p/${portalToken1}`);
  console.log(`  Portal João: /p/${portalToken2}`);
  console.log(`  Portal Pedro: /p/${portalToken3}`);
  return true;
}

// Execução direta: `npm run db:seed`
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { getDb, closeDb } = await import("./client");
  const db = await getDb();
  const done = await seedIfEmpty(db);
  console.log("seed executado:", done);
  await closeDb();
}
