import React from "react";
import { motion } from "framer-motion";
import { PiPlusBold } from "react-icons/pi";

export function CaptureButton({ onClick }: { onClick: () => void }) {
  return (
    <motion.button
      className="fixed bottom-8 right-8 z-50 bg-gradient-to-br from-purple-900 to-pink-800 rounded-full shadow-2xl p-5 flex items-center justify-center glassy-tile"
      whileHover={{ scale: 1.1, boxShadow: "0 0 32px #a21caf99" }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      aria-label="Capture"
    >
      <PiPlusBold size={32} className="text-white" />
    </motion.button>
  );
}
