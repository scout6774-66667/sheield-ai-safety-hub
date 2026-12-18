import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

/**
 * Field-level encryption helper using AES-256-GCM.
 * Protects sensitive personal medical data and emergency contact details at rest.
 */

const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 12; // 96 bits for GCM
const AUTH_TAG_LENGTH = 16;

function getEncryptionKey(): Buffer {
  const isTest =
    process.env.NODE_ENV === "test" ||
    process.env.TEST_MODE === "true" ||
    Boolean(process.env.VITEST);

  const raw = process.env.ENCRYPTION_SECRET?.trim();
  if (!raw || raw.length < 32 || raw.includes("your_32_character_aes_gcm_encryption_key")) {
    if (isTest) {
      const testKey = Buffer.alloc(32);
      Buffer.from("sheield-test-isolated-encryption-key-32b").copy(testKey);
      return testKey;
    }
    throw new Error(
      "Security configuration error: ENCRYPTION_SECRET is missing, shorter than 32 characters, or set to a placeholder.",
    );
  }

  const key = Buffer.alloc(32);
  Buffer.from(raw).copy(key);
  return key;
}

export function encryptField(plainText: string | null | undefined): string | null {
  if (!plainText) return null;
  const key = getEncryptionKey();
  const iv = randomBytes(IV_LENGTH);
  const cipher = createCipheriv(ALGORITHM, key, iv, {
    authTagLength: AUTH_TAG_LENGTH,
  });
  let encrypted = cipher.update(plainText, "utf8", "hex");
  encrypted += cipher.final("hex");
  const tag = cipher.getAuthTag().toString("hex");

  // Format: iv:tag:encrypted
  return `${iv.toString("hex")}:${tag}:${encrypted}`;
}

export function decryptField(cipherText: string | null | undefined): string | null {
  if (!cipherText) return null;
  // If not in encrypted format (e.g. legacy plain text), return as is
  if (!cipherText.includes(":")) return cipherText;

  const parts = cipherText.split(":");
  if (parts.length !== 3) return cipherText;

  const [ivHex, tagHex, encryptedHex] = parts;
  // Only treat as AES-GCM ciphertext if iv (24 hex) and tag (32 hex) match expected format
  if (!/^[0-9a-f]{24}$/i.test(ivHex) || !/^[0-9a-f]{32}$/i.test(tagHex)) {
    return cipherText;
  }

  const key = getEncryptionKey();
  const iv = Buffer.from(ivHex, "hex");
  const tag = Buffer.from(tagHex, "hex");
  const decipher = createDecipheriv(ALGORITHM, key, iv, {
    authTagLength: AUTH_TAG_LENGTH,
  });
  decipher.setAuthTag(tag);
  let decrypted = decipher.update(encryptedHex, "hex", "utf8");
  decrypted += decipher.final("utf8");
  return decrypted;
}
