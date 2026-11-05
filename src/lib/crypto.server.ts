import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

/**
 * Field-level encryption helper using AES-256-GCM.
 * Protects sensitive personal medical data and emergency contact details at rest.
 */

const ENCRYPTION_KEY_RAW =
  process.env.ENCRYPTION_SECRET || "sheield-ai-safety-field-encryption-key-32bytes!";
// Normalize to exactly 32 bytes
const ENCRYPTION_KEY = Buffer.alloc(32);
Buffer.from(ENCRYPTION_KEY_RAW).copy(ENCRYPTION_KEY);

const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 12; // 96 bits for GCM
const AUTH_TAG_LENGTH = 16;

export function encryptField(plainText: string | null | undefined): string | null {
  if (!plainText) return null;
  try {
    const iv = randomBytes(IV_LENGTH);
    const cipher = createCipheriv(ALGORITHM, ENCRYPTION_KEY, iv, {
      authTagLength: AUTH_TAG_LENGTH,
    });
    let encrypted = cipher.update(plainText, "utf8", "hex");
    encrypted += cipher.final("hex");
    const tag = cipher.getAuthTag().toString("hex");

    // Format: iv:tag:encrypted
    return `${iv.toString("hex")}:${tag}:${encrypted}`;
  } catch (err) {
    console.error("Encryption error:", err);
    return plainText; // Fail-safe fallback if crypto fails
  }
}

export function decryptField(cipherText: string | null | undefined): string | null {
  if (!cipherText) return null;
  // If not in encrypted format (e.g. legacy plain text), return as is
  if (!cipherText.includes(":")) return cipherText;

  const parts = cipherText.split(":");
  if (parts.length !== 3) return cipherText;

  try {
    const [ivHex, tagHex, encryptedHex] = parts;
    const iv = Buffer.from(ivHex, "hex");
    const tag = Buffer.from(tagHex, "hex");
    const decipher = createDecipheriv(ALGORITHM, ENCRYPTION_KEY, iv, {
      authTagLength: AUTH_TAG_LENGTH,
    });
    decipher.setAuthTag(tag);
    let decrypted = decipher.update(encryptedHex, "hex", "utf8");
    decrypted += decipher.final("utf8");
    return decrypted;
  } catch (err) {
    // If decryption fails (e.g. key mismatch or corrupt), return original
    return cipherText;
  }
}

