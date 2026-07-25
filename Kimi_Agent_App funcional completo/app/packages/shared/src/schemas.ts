import { z } from "zod";

// Validação de entrada (docs/02-architecture/04-BACKEND — DTOs com Zod)

export const emailSchema = z.string().trim().toLowerCase().email().max(255);

export const registerSchema = z.object({
  companyName: z.string().trim().min(2).max(120),
  name: z.string().trim().min(2).max(120),
  email: emailSchema,
  password: z.string().min(8).max(128),
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1).max(128),
});

export const clientCreateSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: emailSchema,
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  organization: z.string().trim().max(120).optional().or(z.literal("")),
  country: z.string().trim().length(2).optional().or(z.literal("")),
  notes: z.string().trim().max(500).optional().or(z.literal("")),
  customFields: z.record(z.string(), z.string()).default({}),
});

export type ClientCreateInput = z.infer<typeof clientCreateSchema>;

export const customFieldSchema = z.object({
  key: z.string().min(1),
  label: z.string().min(1),
  type: z.enum(["text", "number", "date", "select"]),
  options: z.array(z.string()).optional(),
  enabled: z.boolean().default(true),
});

export const clientFieldsConfigSchema = z.object({
  phoneEnabled: z.boolean().default(true),
  organizationEnabled: z.boolean().default(true),
  countryEnabled: z.boolean().default(true),
  notesEnabled: z.boolean().default(true),
  customFields: z.array(customFieldSchema).max(3).default([]),
});

export type ClientFieldsConfig = z.infer<typeof clientFieldsConfigSchema>;
export type CustomField = z.infer<typeof customFieldSchema>;

export const templateCreateSchema = z.object({
  name: z.string().trim().min(2).max(120),
  description: z.string().trim().max(500).optional().or(z.literal("")),
  items: z
    .array(z.string().trim().min(2).max(160))
    .min(1)
    .max(50),
});

export const caseWizardSchema = z.object({
  templateId: z.string().uuid().nullable(),
  clientId: z.string().uuid().nullable(),
  newClient: clientCreateSchema.nullable(),
  title: z.string().trim().min(3).max(160),
  dueDate: z.string().optional().or(z.literal("")),
  message: z.string().trim().max(2000).optional().or(z.literal("")),
  items: z.array(z.string().trim().min(2).max(160)).min(1).max(50),
});

export const rejectDocumentSchema = z.object({
  reason: z.string().trim().min(3).max(500),
});

export const messageSchema = z.object({
  body: z.string().trim().min(1).max(2000),
});

export const teamInviteSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: emailSchema,
  role: z.enum(["company_admin", "manager", "operator", "viewer"]),
  password: z.string().min(8).max(128),
});

export const companySettingsSchema = z.object({
  name: z.string().trim().min(2).max(120),
  primaryColor: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  portalMessage: z.string().trim().max(500).optional().or(z.literal("")),
  defaultDueDays: z.coerce.number().int().min(1).max(365),
});
