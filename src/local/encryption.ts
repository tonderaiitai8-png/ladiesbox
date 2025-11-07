/**
 * Local encryption/decryption using WebCrypto.
 * All data is encrypted at rest with a key derived from passphrase or biometrics.
 */
function ensureSalt(): string {
  let salt = window.localStorage.getItem("encryption_salt");
  if (!salt) {
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    salt = Array.from(bytes).join(",");
    window.localStorage.setItem("encryption_salt", salt);
  }
  return salt;
}

function parseSalt(raw: string): Uint8Array {
  const parts = raw.split(",").map((value) => Number.parseInt(value, 10));
  if (parts.some((value) => Number.isNaN(value))) {
    window.localStorage.removeItem("encryption_salt");
    return parseSalt(ensureSalt());
  }
  return new Uint8Array(parts);
}

export async function hashString(value: string): Promise<string> {
  const encoded = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", encoded);
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

export class EncryptionService {
  private key: CryptoKey | null = null;

  private async deriveKey(passphrase: string): Promise<CryptoKey> {
    const saltBytes = parseSalt(ensureSalt());
    const keyMaterial = await crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(passphrase),
      { name: "PBKDF2" },
      false,
      ["deriveKey"],
    );
    return crypto.subtle.deriveKey(
      {
        name: "PBKDF2",
        salt: saltBytes,
        iterations: 100_000,
        hash: "SHA-256",
      },
      keyMaterial,
      { name: "AES-GCM", length: 256 },
      false,
      ["encrypt", "decrypt"],
    );
  }

  async setPassphrase(passphrase: string) {
    this.key = await this.deriveKey(passphrase);
  }

  clearKey() {
    this.key = null;
  }

  async encrypt(data: ArrayBuffer): Promise<{ iv: Uint8Array; cipher: ArrayBuffer }> {
    if (!this.key) throw new Error("Key not set");
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const cipher = await crypto.subtle.encrypt(
      { name: "AES-GCM", iv },
      this.key,
      data,
    );
    return { iv, cipher };
  }

  async decrypt(iv: Uint8Array, cipher: ArrayBuffer): Promise<ArrayBuffer> {
    if (!this.key) throw new Error("Key not set");
    return crypto.subtle.decrypt(
      { name: "AES-GCM", iv },
      this.key,
      cipher,
    );
  }
}

export const encryptionService = new EncryptionService();
