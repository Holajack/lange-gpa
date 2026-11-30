"use client";

/**
 * /cards-lab — every code-drawn picture card, large, in one place.
 *
 * This is where the look gets approved before it reaches a lesson: each card
 * is the real thing (the same scene a learner would see), with its id, a mark
 * if it moves, and a button that saves it as a 4K still. Available in local
 * development, or anywhere NEXT_PUBLIC_CARDS_3D=true.
 */

import { useState } from "react";
import { Download } from "lucide-react";
import { Logo } from "@/components/Logo";
import { Card3D } from "@/components/cards3d/Card3D";
import { CARD3D_IDS, CARDS_3D_ON, type Card3DId } from "@/components/cards3d/ids";

const OPEN = CARDS_3D_ON || process.env.NODE_ENV !== "production";
const MOVING: ReadonlySet<string> = new Set(["fish", "dog", "cat", "emo-happy", "emo-sad", "emo-angry", "emo-surprised", "run", "jump", "sleep", "drink"]);

function Tile({ id }: { id: Card3DId }) {
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    try {
      const { toPng } = await import("@/components/cards3d/engine");
      const blob = await toPng(id, 4096);
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `nuri-card-${id}-4k.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } finally {
      setSaving(false);
    }
  };

  return (
    <li className="card overflow-hidden p-3">
      <Card3D id={id} className="aspect-square w-full rounded-[20px]" fallback={<span className="text-muted">…</span>} />
      <div className="mt-3 flex items-center justify-between gap-2 px-1 pb-1">
        <p className="min-w-0 truncate font-mono text-sm text-ink">
          {id}
          {MOVING.has(id) && <span className="ml-2 rounded-full bg-lime/15 px-2 py-0.5 font-sans text-[11px] font-semibold text-lime">moves</span>}
        </p>
        <button
          type="button"
          onClick={() => void save()}
          disabled={saving}
          aria-label={`Save ${id} as a 4K image`}
          className="pill min-h-10 shrink-0 bg-white/8 px-3.5 text-xs font-semibold text-ink disabled:opacity-40"
        >
          <Download size={14} strokeWidth={2.5} aria-hidden /> 4K
        </button>
      </div>
    </li>
  );
}

export default function CardsLabPage() {
  if (!OPEN) {
    return (
      <main className="mx-auto max-w-lg px-5 py-24 text-center text-muted">
        <p>This page is only available in the workshop build.</p>
      </main>
    );
  }
  return (
    <main className="mx-auto w-full max-w-6xl px-4 pb-24 pt-6 sm:px-6">
      <Logo />
      <header className="mt-8">
        <h1 className="headline text-3xl sm:text-4xl">Cards lab</h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
          Picture cards drawn in code. Every card is a short function built from one shared kit of parts, so they look like
          one family and any of them can be changed by editing a number. The ones marked “moves” show their meaning in
          motion.
        </p>
      </header>
      <ul className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {CARD3D_IDS.map((id) => (
          <Tile key={id} id={id} />
        ))}
      </ul>
    </main>
  );
}
