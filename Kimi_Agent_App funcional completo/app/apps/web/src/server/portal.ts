import "server-only";
import { eq, and, gt, isNull } from "drizzle-orm";
import {
  getDb,
  portalTokens,
  cases,
  clients,
  companies,
  hashToken,
  generateToken,
  encryptToken,
  decryptToken,
  type Case,
  type Client,
  type Company,
} from "@mydocsecure/database";
import { PORTAL_TOKEN_DAYS } from "@mydocsecure/shared";

// Portal do cliente sem senha (docs/06-AUTHENTICATION):
// token criptográfico com validade e revogação configuráveis.

export interface PortalContext {
  token: string;
  caseData: Case;
  client: Client;
  company: Company;
}

export async function getPortalContext(token: string): Promise<PortalContext | null> {
  if (!token || token.length < 20) return null;
  const db = await getDb();
  const rows = await db
    .select({ portalToken: portalTokens, caseData: cases, client: clients, company: companies })
    .from(portalTokens)
    .innerJoin(cases, eq(portalTokens.caseId, cases.id))
    .innerJoin(clients, eq(portalTokens.clientId, clients.id))
    .innerJoin(companies, eq(portalTokens.companyId, companies.id))
    .where(
      and(
        eq(portalTokens.tokenHash, hashToken(token)),
        gt(portalTokens.expiresAt, new Date()),
        isNull(portalTokens.revokedAt),
        isNull(companies.deletedAt)
      )
    )
    .limit(1);

  const row = rows[0];
  if (!row) return null;
  return { token, caseData: row.caseData, client: row.client, company: row.company };
}

export async function issuePortalToken(
  companyId: string,
  caseId: string,
  clientId: string
): Promise<string> {
  const db = await getDb();
  const token = generateToken(32);
  await db.insert(portalTokens).values({
    companyId,
    caseId,
    clientId,
    tokenHash: hashToken(token),
    tokenEnc: encryptToken(token),
    expiresAt: new Date(Date.now() + PORTAL_TOKEN_DAYS * 86400000),
  });
  return token;
}

export async function getPortalLinkForCase(caseId: string): Promise<string | null> {
  const db = await getDb();
  const rows = await db
    .select({ tokenEnc: portalTokens.tokenEnc })
    .from(portalTokens)
    .where(
      and(
        eq(portalTokens.caseId, caseId),
        gt(portalTokens.expiresAt, new Date()),
        isNull(portalTokens.revokedAt)
      )
    )
    .limit(1);
  const row = rows[0];
  if (!row) return null;
  return decryptToken(row.tokenEnc);
}
