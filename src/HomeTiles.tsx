import React from "react";
import { motion } from "framer-motion";
import { PiLockKeyFill, PiNotebookFill, PiFolderSimpleLockFill } from "react-icons/pi";

const tiles = [
  {
    label: "Vault",
    icon: <PiLockKeyFill size={48} />,
    color: "from-purple-900 to-pink-800",
    route: "/vault",
  },
  {
    label: "Journal",
    icon: <PiNotebookFill size={48} />,
    color: "from-pink-800 to-purple-700",
    route: "/journal",
  },
  {
    label: "Locker",
    icon: <PiFolderSimpleLockFill size={48} />,
    color: "from-purple-700 to-purple-900",
    route: "/locker",
  },
];

export function HomeTiles({ onTileClick }: { onTileClick: (route: string) => void }) {
  return (
    <div className="flex flex-col gap-8 items-center w-full">
      <div className="flex gap-6 w-full justify-center">
        {tiles.map((tile) => (
          <motion.button
            key={tile.label}
            whileHover={{ scale: 1.06, boxShadow: "0 0 32px #a21caf55" }}
            whileTap={{ scale: 0.97 }}
            className={`flex-1 min-w-[120px] max-w-[180px] aspect-square rounded-3xl bg-gradient-to-br ${tile.color} shadow-xl flex flex-col items-center justify-center gap-2 text-white font-bold text-xl glassy-tile`}
            onClick={() => onTileClick(tile.route)}
          >
            <span className="mb-2">{tile.icon}</span>
            {tile.label}
          </motion.button>
        ))}
      </div>
    </div>
  );
}
