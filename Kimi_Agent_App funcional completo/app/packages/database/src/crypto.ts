import {
  scrypt,
  randomBytes,
  timingSafeEqual,
  createHash,
  createCipheriv,
  createDecipheriv,
} from "node:crypto";

// Hash de senha com scrypt (Node nativo, sem dependências externas).
// Formato: scrypt$N$r$p$salt$hash (tudo base64)

const N = 16384;
const r = 8;
const p = 1;
const KEYLEN = 64;

export function hashPassword(password: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const salt = randomBytes(16);
    scrypt(password, salt, KEYLEN, { N, r, p }, (err, key) => {
      if (err) return reject(err);
      resolve(
        `scrypt$${N}$${r}$${p}$${salt.toString("base64")}$${key.toString("base64")}`
      );
    });
  });
}

export function verifyPassword(password: string, stored: string): Promise<boolean> {
  return new Promise((resolve) => {
    try {
      const [algo, nStr, rStr, pStr, saltB64, hashB64] = stored.split("$");
      if (algo !== "scrypt" || !saltB64 || !hashB64) return resolve(false);
      const salt = Buffer.from(saltB64, "base64");
      const expected = Buffer.from(hashB64, "base64");
      scrypt(
        password,
        salt,
        expected.length,
        { N: Number(nStr), r: Number(rStr), p: Number(pStr) },
        (err, key) => {
          if (err) return resolve(false);
          resolve(timingSafeEqual(key, expected));
        }
      );
    } catch {
      resolve(false);
    }
  });
}

export function generateToken(bytes = 32): string {
  return randomBytes(bytes).toString("base64url");
}

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

// Cifragem reversível de tokens de portal para exibição do link ao admin.
// A validação sempre usa hashToken (irreversível); a cópia cifrada serve
// apenas para a empresa recuperar o link do seu próprio caso.

function appKey(): Buffer {
  const secret = process.env.APP_SECRET ?? "mydocsecure-dev-secret-change-me";
  return createHash("sha256").update(secret).digest();
}

export function encryptToken(token: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", appKey(), iv);
  const enc = Buffer.concat([cipher.update(token, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${iv.toString("base64")}.${tag.toString("base64")}.${enc.toString("base64")}`;
}

export function decryptToken(payload: string): string | null {
  try {
    const [ivB64, tagB64, encB64] = payload.split(".");
    const decipher = createDecipheriv(
      "aes-256-gcm",
      appKey(),
      Buffer.from(ivB64, "base64")
    );
    decipher.setAuthTag(Buffer.from(tagB64, "base64"));
    return Buffer.concat([
      decipher.update(Buffer.from(encB64, "base64")),
      decipher.final(),
    ]).toString("utf8");
  } catch {
    return null;
  }
}
