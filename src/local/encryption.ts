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

export function bytesToBase64(data: ArrayBuffer | Uint8Array): string {
  const bytes = data instanceof ArrayBuffer ? new Uint8Array(data) : data;
  let binary = "";
  for (let i = 0; i < bytes.byteLength; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export function base64ToUint8Array(encoded: string): Uint8Array {
  const binary = atob(encoded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function base64ToArrayBuffer(encoded: string): ArrayBuffer {
  return base64ToUint8Array(encoded).buffer;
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

  hasKey() {
    return this.key !== null;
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

  async encryptString(value: string): Promise<{ iv: string; cipher: string }> {
    const encoded = new TextEncoder().encode(value);
    const { iv, cipher } = await this.encrypt(encoded.buffer);
    return { iv: bytesToBase64(iv), cipher: bytesToBase64(cipher) };
  }

  async decryptString(ivBase64: string, cipherBase64: string): Promise<string> {
    const iv = base64ToUint8Array(ivBase64);
    const cipher = base64ToArrayBuffer(cipherBase64);
    const buffer = await this.decrypt(iv, cipher);
    return new TextDecoder().decode(buffer);
  }
}

export const encryptionService = new EncryptionService();
