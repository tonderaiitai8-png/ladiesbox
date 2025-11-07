import React from "react";
import { PiFolderSimpleLockFill } from "react-icons/pi";
import { useCollection } from "./local/useCollection";

type Evidence = {
  _id: string;
  name: string;
  type: string;
  createdAt: number;
  tamperHash: string;
};

export function Locker() {
  const { data: evidence } = useCollection<Evidence>("evidence");

  return (
    <div className="flex flex-col gap-6">
      <h2 className="text-2xl font-bold flex items-center gap-2">
        <PiFolderSimpleLockFill className="text-pink-400" /> Evidence Locker
      </h2>
      {evidence.length === 0 ? (
        <div className="text-center text-white/70">No evidence yet. Use +Capture to add.</div>
      ) : (
        <ul className="flex flex-col gap-4">
          {evidence.map((item) => (
            <li key={item._id} className="rounded-xl bg-white/10 p-4 shadow glassy-tile">
              <div className="font-semibold text-white">{item.name}</div>
              <div className="text-xs text-white/70">{item.type}</div>
              <div className="text-xs text-white/50">
                {new Date(item.createdAt).toLocaleString()}
              </div>
              <div className="text-xs text-pink-300 mt-1">Tamper Hash: {item.tamperHash.slice(0, 12)}…</div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
