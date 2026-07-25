import type {
  InternalRole,
  Permission,
  PlanId,
  CaseStatus,
  DocumentStatus,
} from "./types";

// ---- Papéis e permissões (docs/01-business/03-USERS_AND_ROLES) ----

export const ROLE_PERMISSIONS: Record<InternalRole, Permission[]> = {
  super_admin: [
    "companies:manage",
    "users:manage",
    "clients:manage",
    "cases:create",
    "cases:read",
    "cases:update",
    "cases:delete",
    "documents:upload",
    "documents:download",
    "documents:delete",
    "templates:manage",
    "audit:read",
    "settings:manage",
  ],
  company_admin: [
    "users:manage",
    "clients:manage",
    "cases:create",
    "cases:read",
    "cases:update",
    "cases:delete",
    "documents:upload",
    "documents:download",
    "documents:delete",
    "templates:manage",
    "audit:read",
    "settings:manage",
  ],
  manager: [
    "clients:manage",
    "cases:create",
    "cases:read",
    "cases:update",
    "documents:upload",
    "documents:download",
    "templates:manage",
    "audit:read",
  ],
  operator: [
    "cases:read",
    "cases:update",
    "documents:upload",
    "documents:download",
  ],
  viewer: ["cases:read", "documents:download"],
};

export const ROLE_LABEL_KEYS: Record<InternalRole, string> = {
  super_admin: "roles.super_admin",
  company_admin: "roles.company_admin",
  manager: "roles.manager",
  operator: "roles.operator",
  viewer: "roles.viewer",
};

// ---- Planos (docs/00-foundation/01-VISION) ----

export interface PlanConfig {
  id: PlanId;
  priceEur: number;
  maxClients: number | null; // null = ilimitado
  storageGb: number;
  maxFileMb: number;
}

export const PLANS: Record<PlanId, PlanConfig> = {
  basic: { id: "basic", priceEur: 19, maxClients: 100, storageGb: 5, maxFileMb: 10 },
  professional: { id: "professional", priceEur: 49, maxClients: 500, storageGb: 50, maxFileMb: 25 },
  enterprise: { id: "enterprise", priceEur: 99, maxClients: null, storageGb: 200, maxFileMb: 50 },
};

// ---- Workflows (docs/01-business/06-WORKFLOWS) ----

export const CASE_WORKFLOW: Record<CaseStatus, CaseStatus[]> = {
  draft: ["active", "cancelled"],
  active: ["in_progress", "cancelled", "completed"],
  in_progress: ["completed", "cancelled"],
  completed: [],
  cancelled: [],
};

export const DOCUMENT_WORKFLOW: Record<DocumentStatus, DocumentStatus[]> = {
  requested: ["sent", "archived"],
  sent: ["in_review", "approved", "rejected", "archived"],
  in_review: ["approved", "rejected", "archived"],
  approved: ["archived"],
  rejected: ["sent", "archived"], // reenvio gera nova versão
  archived: [],
};

// ---- Upload (docs/02-architecture/07-STORAGE) ----

export const ALLOWED_MIME_TYPES: Record<string, string[]> = {
  "application/pdf": [".pdf"],
  "image/jpeg": [".jpg", ".jpeg"],
  "image/png": [".png"],
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"],
};

export const SESSION_COOKIE = "mds_session";
export const LOCALE_COOKIE = "mds_locale";
export const PORTAL_TOKEN_DAYS = 30;
export const SESSION_DAYS = 7;

// ---- Países (ISO 3166 alpha-2) ----

export const COUNTRIES = [
  { code: "AR", name: "Argentina" },
  { code: "BO", name: "Bolivia" },
  { code: "BR", name: "Brasil" },
  { code: "CL", name: "Chile" },
  { code: "CO", name: "Colombia" },
  { code: "CR", name: "Costa Rica" },
  { code: "CU", name: "Cuba" },
  { code: "DO", name: "República Dominicana" },
  { code: "EC", name: "Ecuador" },
  { code: "ES", name: "España" },
  { code: "GT", name: "Guatemala" },
  { code: "HN", name: "Honduras" },
  { code: "MX", name: "México" },
  { code: "NI", name: "Nicaragua" },
  { code: "PA", name: "Panamá" },
  { code: "PE", name: "Perú" },
  { code: "PT", name: "Portugal" },
  { code: "PY", name: "Paraguay" },
  { code: "SV", name: "El Salvador" },
  { code: "UY", name: "Uruguay" },
  { code: "VE", name: "Venezuela" },
] as const;

export type CountryCode = (typeof COUNTRIES)[number]["code"];
