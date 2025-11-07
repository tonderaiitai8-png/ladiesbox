import React from "react";
import { PiImageFill } from "react-icons/pi";
import { useCollection } from "./local/useCollection";

type Photo = {
  _id: string;
  name: string;
  createdAt: number;
  encryptedBlob: ArrayBuffer;
};

export function Vault() {
  const { data: photos } = useCollection<Photo>("photos");

  return (
    <div className="flex flex-col gap-6">
      <h2 className="text-2xl font-bold flex items-center gap-2">
        <PiImageFill className="text-pink-400" /> Photo Vault
      </h2>
      {photos.length === 0 ? (
        <div className="text-center text-white/70">No photos yet. Use +Capture to add.</div>
      ) : (
        <div className="grid grid-cols-3 gap-3">
          {photos.map((photo) => (
            <div key={photo._id} className="rounded-xl overflow-hidden bg-white/10 shadow glassy-tile">
              <img
                src={URL.createObjectURL(new Blob([photo.encryptedBlob]))}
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
