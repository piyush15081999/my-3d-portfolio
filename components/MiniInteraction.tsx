"use client";

import { useState } from "react";

export default function MiniInteraction() {
  const [count, setCount] = useState(0);

  return (
    <section className="py-20 px-6 text-white">
      <h2 className="text-3xl font-semibold">Unlock CV</h2>

      <button
        onClick={() => setCount((c) => Math.min(3, c + 1))}
        className="mt-6 rounded-xl bg-white px-4 py-2 text-black"
      >
        Collect token ({count}/3)
      </button>

      {count === 3 && (
        <a
          href="/Piyush_CV.pdf"
          className="ml-4 underline"
        >
          Download CV
        </a>
      )}
    </section>
  );
}
