import { safeStorage } from "electron";

const ENC_PREFIX = "enc:";

/**
 * Encrypts a secret string using Electron safeStorage when available.
 * Values are prefixed with "enc:" so legacy plaintext values remain readable.
 */
export function encryptSecret(value: string | null | undefined): string | null | undefined {
  if (value === undefined) return undefined;
  if (value === null || value === "") return value;
  if (value.startsWith(ENC_PREFIX)) return value;

  try {
    if (safeStorage.isEncryptionAvailable()) {
      const encrypted = safeStorage.encryptString(value);
      return `${ENC_PREFIX}${encrypted.toString("base64")}`;
    }
  } catch (err) {
    console.warn("[Security] safeStorage encryption unavailable, storing value as-is:", err);
  }
  return value;
}

/**
 * Decrypts a secret previously encrypted with encryptSecret.
 * Returns legacy plaintext strings unchanged.
 */
export function decryptSecret(value: string | null | undefined): string | null {
  if (!value) return value ?? null;
  if (!value.startsWith(ENC_PREFIX)) return value;

  try {
    if (safeStorage.isEncryptionAvailable()) {
      const buffer = Buffer.from(value.slice(ENC_PREFIX.length), "base64");
      return safeStorage.decryptString(buffer);
    }
    console.warn("[Security] safeStorage decryption unavailable.");
    return null;
  } catch (err) {
    console.error("[Security] Failed to decrypt stored secret:", err);
    return null;
  }
}

/**
 * Encrypts the nested apiKey field inside settings.brandFonts JSON (YouTube credentials).
 */
export function encryptBrandFonts(value: string | null | undefined): string | null | undefined {
  if (value === undefined || value === null || value === "") return value;
  try {
    const parsed = JSON.parse(value);
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed) && typeof parsed.apiKey === "string") {
      parsed.apiKey = encryptSecret(parsed.apiKey) ?? "";
      return JSON.stringify(parsed);
    }
  } catch {
    // Not valid JSON; leave unchanged
  }
  return value;
}

/**
 * Decrypts the nested apiKey field inside settings.brandFonts JSON (YouTube credentials).
 */
export function decryptBrandFonts(value: string | null | undefined): string | null {
  if (!value) return value ?? null;
  try {
    const parsed = JSON.parse(value);
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed) && typeof parsed.apiKey === "string") {
      parsed.apiKey = decryptSecret(parsed.apiKey) ?? "";
      return JSON.stringify(parsed);
    }
  } catch {
    // Not valid JSON; leave unchanged
  }
  return value;
}
