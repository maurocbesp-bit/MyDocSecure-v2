// Tipos de domínio — MyDocSecure (ver docs/01-business)

export type Locale = "pt" | "es" | "en";

export type InternalRole =
  | "super_admin"
  | "company_admin"
  | "manager"
  | "operator"
  | "viewer";

export type Permission =
  | "companies:manage"
  | "users:manage"
  | "clients:manage"
  | "cases:create"
  | "cases:read"
  | "cases:update"
  | "cases:delete"
  | "documents:upload"
  | "documents:download"
  | "documents:delete"
  | "templates:manage"
  | "audit:read"
  | "settings:manage";

export type UserStatus = "pending" | "active" | "inactive";

export type PlanId = "basic" | "professional" | "enterprise";

export type CaseStatus =
  | "draft"
  | "active"
  | "in_progress"
  | "completed"
  | "cancelled";

export type DocumentStatus =
  | "requested"
  | "sent"
  | "in_review"
  | "approved"
  | "rejected"
  | "archived";

export type RequestType = "upload" | "signature" | "data_update" | "review";

export interface SessionUser {
  id: string;
  companyId: string | null; // null apenas para super_admin
  email: string;
  name: string;
  role: InternalRole;
  isSuperAdmin: boolean;
}

export interface PortalSession {
  token: string;
  caseId: string;
  clientId: string;
  companyId: string;
  expiresAt: Date;
}
