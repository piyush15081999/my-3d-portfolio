"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";

export default function StartOverlay({ onStart }: { onStart: () => void }) {
  const [open, setOpen] = useState(true);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[9999] bg-black text-white flex items-center justify-center"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(80,120,255,0.25),transparent_50%)]" />

          <div className="relative max-w-2xl px-6 text-center">
            <p className="text-xs tracking-[0.3em] text-white/50">
              CINEMATIC PORTFOLIO
            </p>

            <h1 className="mt-4 text-4xl md:text-6xl font-semibold">
              Piyush Kumar
            </h1>

            <p className="mt-4 text-white/70">
              Scroll-driven 3D experience. Best on desktop.
            </p>

            <button
              onClick={() => {
                setOpen(false);
                onStart();
              }}
              className="mt-8 rounded-xl bg-white px-6 py-3 text-black font-medium hover:opacity-90"
            >
              Start Experience
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
