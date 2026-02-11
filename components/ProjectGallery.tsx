"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";

const projects = [
  {
    title: "ML Intrusion Detection (AWS)",
    desc: "CICIDS2017 + Flask + CloudWatch",
  },
  {
    title: "AI PDF Assistant",
    desc: "FAISS + Ollama local LLM",
  },
  {
    title: "AWS Web Platform",
    desc: "EC2 · S3 · CI/CD",
  },
];

export default function ProjectGallery() {
  const [active, setActive] = useState<any>(null);

  return (
    <section className="py-20 px-6">
      <h2 className="text-4xl text-white font-semibold mb-8">Projects</h2>

      <div className="flex gap-4 overflow-x-auto">
        {projects.map((p) => (
          <button
            key={p.title}
            onClick={() => setActive(p)}
            className="min-w-[280px] rounded-xl border border-white/10 bg-white/5 p-4 text-left text-white hover:bg-white/10"
          >
            <h3 className="text-xl font-semibold">{p.title}</h3>
            <p className="mt-2 text-white/70">{p.desc}</p>
          </button>
        ))}
      </div>

      <AnimatePresence>
        {active && (
          <motion.div
            className="fixed inset-0 bg-black/70 flex items-center justify-center"
            onClick={() => setActive(null)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="bg-zinc-950 p-6 rounded-xl text-white max-w-lg"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-2xl font-semibold">{active.title}</h3>
              <p className="mt-2 text-white/70">{active.desc}</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
