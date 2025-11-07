/**
 * Local encryption/decryption using WebCrypto.
 * All data is encrypted at rest with a key derived from passphrase or biometrics.
 */
export class EncryptionService {
  private key: CryptoKey | null = null;

  async deriveKey(passphrase: string): Promise<CryptoKey> {
    const enc = new TextEncoder();
    const salt = window.localStorage.getItem("encryption_salt") ||
      (crypto.getRandomValues(new Uint8Array(16)).toString() && window.localStorage.setItem("encryption_salt", crypto.getRandomValues(new Uint8Array(16)).toString()));
    const keyMaterial = await window.crypto.subtle.importKey(
      "raw",
      enc.encode(passphrase),
      { name: "PBKDF2" },
      false,
      ["deriveKey"]
    );
    return window.crypto.subtle.deriveKey(
      {
        name: "PBKDF2",
        salt: enc.encode(salt as string),
        iterations: 100_000,
        hash: "SHA-256",
      },
      keyMaterial,
      { name: "AES-GCM", length: 256 },
      false,
      ["encrypt", "decrypt"]
    );
  }

  async setPassphrase(passphrase: string) {
    this.key = await this.deriveKey(passphrase);
  }

  async encrypt(data: ArrayBuffer): Promise<{ iv: Uint8Array; cipher: ArrayBuffer }> {
    if (!this.key) throw new Error("Key not set");
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const cipher = await crypto.subtle.encrypt(
      { name: "AES-GCM", iv },
      this.key,
      data
    );
    return { iv, cipher };
  }

  async decrypt(iv: Uint8Array, cipher: ArrayBuffer): Promise<ArrayBuffer> {
    if (!this.key) throw new Error("Key not set");
    return crypto.subtle.decrypt(
      { name: "AES-GCM", iv },
      this.key,
      cipher
    );
  }
}

export const encryptionService = new EncryptionService();
