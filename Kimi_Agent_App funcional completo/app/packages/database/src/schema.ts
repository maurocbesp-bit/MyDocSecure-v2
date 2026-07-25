import {
  pgTable,
  uuid,
  text,
  varchar,
  timestamp,
  integer,
  bigint,
  boolean,
  jsonb,
  bigserial,
  uniqueIndex,
  index,
} from "drizzle-orm/pg-core";

// Convenções (docs/02-architecture/03-DATABASE):
// - tabelas no plural, snake_case
// - PKs UUID
// - colunas de auditoria created_at / updated_at
// - soft-delete via deleted_at
// - company_id obrigatório em tabelas tenant-specific

export const companies = pgTable("companies", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 120 }).notNull(),
  slug: varchar("slug", { length: 140 }).notNull().unique(),
  plan: varchar("plan", { length: 20 }).notNull().default("basic"),
  primaryColor: varchar("primary_color", { length: 7 }).notNull().default("#1d4ed8"),
  portalMessage: text("portal_message").notNull().default(""),
  defaultDueDays: integer("default_due_days").notNull().default(15),
  storageUsedBytes: bigint("storage_used_bytes", { mode: "number" }).notNull().default(0),
  clientFieldsConfig: jsonb("client_fields_config").default({
    phoneEnabled: true,
    organizationEnabled: true,
    countryEnabled: true,
    notesEnabled: true,
    customFields: [],
  }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  deletedAt: timestamp("deleted_at", { withTimezone: true }),
});

export const users = pgTable(
  "users",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    companyId: uuid("company_id").references(() => companies.id), // null = super admin
    email: varchar("email", { length: 255 }).notNull().unique(),
    name: varchar("name", { length: 120 }).notNull(),
    passwordHash: text("password_hash").notNull(),
    role: varchar("role", { length: 30 }).notNull().default("company_admin"),
    status: varchar("status", { length: 20 }).notNull().default("active"),
    lastLoginAt: timestamp("last_login_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("users_company_idx").on(t.companyId, t.email)]
);

export const sessions = pgTable(
  "sessions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id").notNull().references(() => users.id),
    tokenHash: text("token_hash").notNull().unique(),
    ip: varchar("ip", { length: 64 }),
    userAgent: text("user_agent"),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("sessions_user_idx").on(t.userId)]
);

export const clients = pgTable(
  "clients",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    companyId: uuid("company_id").notNull().references(() => companies.id),
    name: varchar("name", { length: 120 }).notNull(),
    email: varchar("email", { length: 255 }).notNull(),
    phone: varchar("phone", { length: 40 }).notNull().default(""),
    organization: text("organization"),
    country: varchar("country", { length: 2 }),
    customFields: jsonb("custom_fields").default({}).notNull(),
    notes: text("notes").notNull().default(""),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
  },
  (t) => [
    uniqueIndex("clients_company_email_idx").on(t.companyId, t.email),
    index("clients_company_idx").on(t.companyId, t.id),
  ]
);

export const templates = pgTable(
  "templates",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    companyId: uuid("company_id").notNull().references(() => companies.id),
    name: varchar("name", { length: 120 }).notNull(),
    description: text("description").notNull().default(""),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("templates_company_idx").on(t.companyId, t.id)]
);

export const templateItems = pgTable(
  "template_items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    templateId: uuid("template_id").notNull().references(() => templates.id),
    title: varchar("title", { length: 160 }).notNull(),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (t) => [index("template_items_template_idx").on(t.templateId)]
);

export const cases = pgTable(
  "cases",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    companyId: uuid("company_id").notNull().references(() => companies.id),
    clientId: uuid("client_id").notNull().references(() => clients.id),
    templateId: uuid("template_id").references(() => templates.id),
    title: varchar("title", { length: 160 }).notNull(),
    message: text("message").notNull().default(""),
    status: varchar("status", { length: 20 }).notNull().default("active"),
    dueDate: timestamp("due_date", { withTimezone: true }),
    completedAt: timestamp("completed_at", { withTimezone: true }),
    cancelledAt: timestamp("cancelled_at", { withTimezone: true }),
    createdBy: uuid("created_by").references(() => users.id),
    createdByName: varchar("created_by_name", { length: 120 }).notNull().default(""),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("cases_company_client_idx").on(t.companyId, t.clientId),
    index("cases_company_status_idx").on(t.companyId, t.status),
  ]
);

// Solicitação de documento dentro de um caso (docs/01-business/05-DOCUMENT_REQUESTS)
export const caseItems = pgTable(
  "case_items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    companyId: uuid("company_id").notNull().references(() => companies.id),
    caseId: uuid("case_id").notNull().references(() => cases.id),
    title: varchar("title", { length: 160 }).notNull(),
    requestType: varchar("request_type", { length: 20 }).notNull().default("upload"),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (t) => [index("case_items_case_idx").on(t.companyId, t.caseId)]
);

export const documents = pgTable(
  "documents",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    companyId: uuid("company_id").notNull().references(() => companies.id),
    caseId: uuid("case_id").notNull().references(() => cases.id),
    caseItemId: uuid("case_item_id").references(() => caseItems.id),
    clientId: uuid("client_id").notNull().references(() => clients.id),
    originalName: varchar("original_name", { length: 255 }).notNull(),
    storagePath: text("storage_path").notNull(),
    mimeType: varchar("mime_type", { length: 120 }).notNull(),
    size: integer("size").notNull(),
    status: varchar("status", { length: 20 }).notNull().default("sent"),
    version: integer("version").notNull().default(1),
    uploadedByType: varchar("uploaded_by_type", { length: 10 }).notNull().default("client"),
    uploadedByName: varchar("uploaded_by_name", { length: 120 }).notNull().default(""),
    rejectionReason: text("rejection_reason"),
    reviewedByName: varchar("reviewed_by_name", { length: 120 }),
    reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
  },
  (t) => [
    index("documents_company_case_idx").on(t.companyId, t.caseId),
    index("documents_company_client_idx").on(t.companyId, t.clientId),
    index("documents_company_status_idx").on(t.companyId, t.status),
  ]
);

// Versionamento sem sobrescrita (docs/01-business/04-DOCUMENTS)
export const documentVersions = pgTable(
  "document_versions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    documentId: uuid("document_id").notNull().references(() => documents.id),
    version: integer("version").notNull(),
    storagePath: text("storage_path").notNull(),
    size: integer("size").notNull(),
    mimeType: varchar("mime_type", { length: 120 }).notNull(),
    createdByName: varchar("created_by_name", { length: 120 }).notNull().default(""),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("document_versions_doc_idx").on(t.documentId)]
);

// Magic links do portal do cliente (docs/02-architecture/06-AUTHENTICATION)
export const portalTokens = pgTable(
  "portal_tokens",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    companyId: uuid("company_id").notNull().references(() => companies.id),
    caseId: uuid("case_id").notNull().references(() => cases.id),
    clientId: uuid("client_id").notNull().references(() => clients.id),
    tokenHash: text("token_hash").notNull().unique(),
    tokenEnc: text("token_enc").notNull(), // cópia cifrada (AES-256-GCM) para exibir o link ao admin
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    revokedAt: timestamp("revoked_at", { withTimezone: true }),
    lastUsedAt: timestamp("last_used_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("portal_tokens_case_idx").on(t.companyId, t.caseId)]
);

export const messages = pgTable(
  "messages",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    companyId: uuid("company_id").notNull().references(() => companies.id),
    caseId: uuid("case_id").notNull().references(() => cases.id),
    senderType: varchar("sender_type", { length: 10 }).notNull(), // user | client
    senderId: uuid("sender_id"),
    senderName: varchar("sender_name", { length: 120 }).notNull(),
    body: text("body").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("messages_case_idx").on(t.companyId, t.caseId)]
);

export const notifications = pgTable(
  "notifications",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    companyId: uuid("company_id").notNull().references(() => companies.id),
    userId: uuid("user_id").references(() => users.id), // destinatário interno (null = toda a empresa)
    type: varchar("type", { length: 40 }).notNull(),
    title: varchar("title", { length: 200 }).notNull(),
    body: text("body").notNull().default(""),
    channel: varchar("channel", { length: 10 }).notNull().default("inapp"),
    caseId: uuid("case_id").references(() => cases.id),
    readAt: timestamp("read_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("notifications_company_idx").on(t.companyId, t.userId)]
);

// Auditoria imutável (docs/02-architecture/03-DATABASE): PK identity, sem update/delete na aplicação
export const auditLogs = pgTable(
  "audit_logs",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    companyId: uuid("company_id"),
    actorType: varchar("actor_type", { length: 10 }).notNull(), // user | client | system
    actorId: uuid("actor_id"),
    actorName: varchar("actor_name", { length: 120 }).notNull(),
    action: varchar("action", { length: 60 }).notNull(),
    entity: varchar("entity", { length: 40 }).notNull(),
    entityId: varchar("entity_id", { length: 64 }),
    metadata: jsonb("metadata"),
    ip: varchar("ip", { length: 64 }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("audit_logs_company_idx").on(t.companyId, t.id)]
);

export const subscriptions = pgTable("subscriptions", {
  id: uuid("id").primaryKey().defaultRandom(),
  companyId: uuid("company_id").notNull().references(() => companies.id).unique(),
  plan: varchar("plan", { length: 20 }).notNull().default("basic"),
  status: varchar("status", { length: 20 }).notNull().default("trialing"),
  startedAt: timestamp("started_at", { withTimezone: true }).notNull().defaultNow(),
});

export const backups = pgTable("backups", {
  id: uuid("id").primaryKey().defaultRandom(),
  status: varchar("status", { length: 20 }).notNull().default("ok"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Company = typeof companies.$inferSelect;
export type User = typeof users.$inferSelect;
export type Client = typeof clients.$inferSelect;
export type Template = typeof templates.$inferSelect;
export type TemplateItem = typeof templateItems.$inferSelect;
export type Case = typeof cases.$inferSelect;
export type CaseItem = typeof caseItems.$inferSelect;
export type Document = typeof documents.$inferSelect;
export type DocumentVersion = typeof documentVersions.$inferSelect;
export type PortalToken = typeof portalTokens.$inferSelect;
export type Message = typeof messages.$inferSelect;
export type Notification = typeof notifications.$inferSelect;
export type AuditLog = typeof auditLogs.$inferSelect;
