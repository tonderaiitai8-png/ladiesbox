import React, { useEffect, useState } from "react";
import { PiImageFill } from "react-icons/pi";
import { useCollection } from "./local/useCollection";
import { base64ToArrayBuffer, base64ToUint8Array, encryptionService } from "./local/encryption";

type EncryptedPhoto = {
  _id: string;
  name: string;
  createdAt: number;
  encryptedBlob: string;
  iv: string;
};

export function Vault() {
  const { data: encryptedPhotos } = useCollection<EncryptedPhoto>("photos");
  const [photos, setPhotos] = useState<Array<EncryptedPhoto & { url: string }>>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const urls: string[] = [];

    async function decryptPhotos() {
      if (!encryptionService.hasKey()) {
        setPhotos([]);
        setError("Unlock the vault to view photos.");
        return;
      }

      try {
        const decrypted = await Promise.all(
          encryptedPhotos.map(async (photo) => {
            const cipher = base64ToArrayBuffer(photo.encryptedBlob);
            const iv = base64ToUint8Array(photo.iv);
            const buffer = await encryptionService.decrypt(iv, cipher);
            const url = URL.createObjectURL(new Blob([buffer]));
            urls.push(url);
            return { ...photo, url };
          }),
        );
        if (!cancelled) {
          setPhotos(decrypted);
          setError(null);
        }
      } catch (err) {
        console.error("Failed to decrypt photos", err);
        if (!cancelled) {
          setPhotos([]);
          setError("Unable to decrypt photos. Unlock with your passphrase and try again.");
        }
      }
    }

    void decryptPhotos();

    return () => {
      cancelled = true;
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [encryptedPhotos]);

  return (
    <div className="flex flex-col gap-6">
      <h2 className="text-2xl font-bold flex items-center gap-2">
        <PiImageFill className="text-pink-400" /> Photo Vault
      </h2>
      {error ? (
        <div className="text-center text-white/70">{error}</div>
      ) : photos.length === 0 ? (
        <div className="text-center text-white/70">No photos yet. Use +Capture to add.</div>
      ) : (
        <div className="grid grid-cols-3 gap-3">
          {photos.map((photo) => (
            <div key={photo._id} className="rounded-xl overflow-hidden bg-white/10 shadow glassy-tile">
              <img
                src={photo.url}
                alt={photo.name}
                className="w-full h-28 object-cover"
              />
              <div className="p-2 text-xs text-white/80">{photo.name}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
