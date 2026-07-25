import "server-only";
import { mkdir, writeFile, readFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { ALLOWED_MIME_TYPES } from "@mydocsecure/shared";

// Storage (docs/07-STORAGE): /companyId/clientId/caseId/arquivo
// Nome físico é UUID; o nome original fica apenas nos metadados.

export const STORAGE_DIR = process.env.STORAGE_DIR ?? "./data/storage";

export interface StoredFile {
  storagePath: string;
  size: number;
}

export function validateUpload(
  file: File,
  maxFileMb: number
): { ok: true } | { ok: false; reason: "tooLarge" | "invalidType" } {
  const allowed = Object.keys(ALLOWED_MIME_TYPES);
  const ext = path.extname(file.name).toLowerCase();
  const mimeOk = allowed.includes(file.type);
  const extOk = Object.values(ALLOWED_MIME_TYPES).flat().includes(ext);
  if (!mimeOk || !extOk) return { ok: false, reason: "invalidType" };
  if (file.size > maxFileMb * 1024 * 1024) return { ok: false, reason: "tooLarge" };
  return { ok: true };
}

export async function storeFile(
  companyId: string,
  clientId: string,
  caseId: string,
  file: File
): Promise<StoredFile> {
  const ext = path.extname(file.name).toLowerCase() || ".bin";
  const relPath = path.join(companyId, clientId, caseId, `${randomUUID()}${ext}`);
  const absPath = path.join(STORAGE_DIR, relPath);

  // Previne path traversal — o caminho final deve ficar dentro do STORAGE_DIR
  const resolved = path.resolve(absPath);
  if (!resolved.startsWith(path.resolve(STORAGE_DIR))) {
    throw new Error("invalid storage path");
  }

  await mkdir(path.dirname(resolved), { recursive: true });
  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(resolved, buffer);
  return { storagePath: relPath, size: buffer.length };
}

export async function readStoredFile(storagePath: string): Promise<Buffer> {
  const resolved = path.resolve(path.join(STORAGE_DIR, storagePath));
  if (!resolved.startsWith(path.resolve(STORAGE_DIR))) {
    throw new Error("invalid storage path");
  }
  return readFile(resolved);
}
