import { ROLE_PERMISSIONS, type Permission, type SessionUser } from "@mydocsecure/shared";

// Versão client-safe de `can` (a de server/auth.ts é server-only)
export function can(user: Pick<SessionUser, "role">, permission: Permission): boolean {
  return ROLE_PERMISSIONS[user.role]?.includes(permission) ?? false;
}
