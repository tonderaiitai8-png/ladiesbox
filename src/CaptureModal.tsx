import React, { useRef, useState } from "react";
import { toast } from "sonner";
import { saveEncrypted } from "./local/storage";
import { encryptionService, bytesToBase64, hashString } from "./local/encryption";
import { v4 as uuidv4 } from "uuid";

export function CaptureModal({ open, onClose, onSaved }: { open: boolean; onClose: () => void; onSaved: () => void }) {
  const [tab, setTab] = useState<"photo" | "journal" | "evidence">("photo");
  const [file, setFile] = useState<File | null>(null);
  const [journalText, setJournalText] = useState("");
  const [evidenceFile, setEvidenceFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);

  const fileInput = useRef<HTMLInputElement>(null);

  if (!open) return null;

  async function handlePhotoImport(e: React.FormEvent) {
    e.preventDefault();
    if (!file) return;
    if (!encryptionService.hasKey()) {
      toast.error("Unlock the vault with your passphrase before capturing.");
      return;
    }
    setSaving(true);
    try {
      const arrayBuffer = await file.arrayBuffer();
      const { cipher, iv } = await encryptionService.encrypt(arrayBuffer);
      const id = uuidv4();
      await saveEncrypted("photos", {
        id,
        _id: id,
        name: file.name,
        createdAt: Date.now(),
        encryptedBlob: bytesToBase64(cipher),
        iv: bytesToBase64(iv),
        tags: [],
        faces: [],
        hash: await hash(arrayBuffer),
      });
      toast.success("Photo encrypted and saved locally.");
      onSaved();
      onClose();
    } catch (error) {
      console.error("Failed to save photo", error);
      toast.error("Unlock the vault with your passphrase before capturing.");
    } finally {
      setSaving(false);
    }
  }

  async function handleJournalSave(e: React.FormEvent) {
    e.preventDefault();
    if (!journalText) return;
    if (!encryptionService.hasKey()) {
      toast.error("Unlock the vault with your passphrase before saving.");
      return;
    }
    setSaving(true);
    try {
      const { cipher, iv } = await encryptionService.encryptString(journalText);
      const id = uuidv4();
      await saveEncrypted("journalEntries", {
        id,
        _id: id,
        encryptedContent: cipher,
        iv,
        createdAt: Date.now(),
        mood: null,
        stickers: [],
        hash: await hashString(journalText),
      });
      toast.success("Journal entry secured locally.");
      onSaved();
      onClose();
    } catch (error) {
      console.error("Failed to save journal entry", error);
      toast.error("Unlock the vault with your passphrase before saving.");
    } finally {
      setSaving(false);
    }
  }

  async function handleEvidenceImport(e: React.FormEvent) {
    e.preventDefault();
    if (!evidenceFile) return;
    if (!encryptionService.hasKey()) {
      toast.error("Unlock the vault with your passphrase before capturing.");
      return;
    }
    setSaving(true);
    try {
      const arrayBuffer = await evidenceFile.arrayBuffer();
      const { cipher, iv } = await encryptionService.encrypt(arrayBuffer);
      const id = uuidv4();
      await saveEncrypted("evidence", {
        id,
        _id: id,
        name: evidenceFile.name,
        type: evidenceFile.type || "file",
        createdAt: Date.now(),
        encryptedBlob: bytesToBase64(cipher),
        iv: bytesToBase64(iv),
        tamperHash: await hash(arrayBuffer),
        hidden: false,
      });
      toast.success("Evidence encrypted and saved locally.");
      onSaved();
      onClose();
    } catch (error) {
      console.error("Failed to save evidence", error);
      toast.error("Unlock the vault with your passphrase before capturing.");
    } finally {
      setSaving(false);
    }
  }

  async function hash(buffer: ArrayBuffer) {
    const buf = await crypto.subtle.digest("SHA-256", buffer);
    return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md flex flex-col gap-6">
        <div className="flex gap-2">
          <button
            className={`button flex-1 ${tab === "photo" ? "bg-pink-800 text-white" : "bg-white text-pink-800"}`}
            onClick={() => setTab("photo")}
          >
            Photo
          </button>
          <button
            className={`button flex-1 ${tab === "journal" ? "bg-pink-800 text-white" : "bg-white text-pink-800"}`}
            onClick={() => setTab("journal")}
          >
            Journal
          </button>
          <button
            className={`button flex-1 ${tab === "evidence" ? "bg-pink-800 text-white" : "bg-white text-pink-800"}`}
            onClick={() => setTab("evidence")}
          >
            Evidence
          </button>
        </div>
        {tab === "photo" && (
          <form className="flex flex-col gap-4" onSubmit={handlePhotoImport}>
            <input
              type="file"
              accept="image/*"
              ref={fileInput}
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="input"
              required
            />
            <button className="button bg-pink-800 text-white" type="submit" disabled={saving || !file}>
              {saving ? "Saving..." : "Import Photo"}
            </button>
          </form>
        )}
        {tab === "journal" && (
          <form className="flex flex-col gap-4" onSubmit={handleJournalSave}>
            <textarea
              className="input"
              placeholder="Write your journal entry…"
              value={journalText}
              onChange={(e) => setJournalText(e.target.value)}
              rows={5}
              required
            />
            <button className="button bg-pink-800 text-white" type="submit" disabled={saving || !journalText}>
              {saving ? "Saving..." : "Save Entry"}
            </button>
          </form>
        )}
        {tab === "evidence" && (
          <form className="flex flex-col gap-4" onSubmit={handleEvidenceImport}>
            <input
              type="file"
              ref={fileInput}
              onChange={(e) => setEvidenceFile(e.target.files?.[0] || null)}
              className="input"
              required
            />
            <button className="button bg-pink-800 text-white" type="submit" disabled={saving || !evidenceFile}>
              {saving ? "Saving..." : "Import Evidence"}
            </button>
          </form>
        )}
        <button className="button bg-white text-pink-800 border border-pink-800" onClick={onClose}>
          Cancel
        </button>
      </div>
    </div>
  );
}
