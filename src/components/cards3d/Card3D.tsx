"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Card3DId } from "./ids";

/**
 * One code-drawn card. Loads the stage (and Three.js) only when a card like
 * this is actually on the page; until its first frame lands — and for good,
 * if this browser cannot draw it — it shows `fallback` (the card's emoji).
 */
export function Card3D({
  id,
  className = "",
  fallback,
}: {
  id: Card3DId;
  /** sizes the square; the canvas fills it */
  className?: string;
  fallback?: ReactNode;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [state, setState] = useState<"loading" | "drawn" | "failed">("loading");

  useEffect(() => {
    let alive = true;
    let release: (() => void) | null = null;
    setState("loading");
    import("./engine")
      .then((engine) => {
        if (!alive || !canvas.current) return;
        release = engine.mount(id, canvas.current);
        setState(release ? "drawn" : "failed");
      })
      .catch(() => alive && setState("failed"));
    return () => {
      alive = false;
      release?.();
    };
  }, [id]);

  if (state === "failed") return <>{fallback}</>;

  return (
    <span aria-hidden className={`pointer-events-none relative inline-block select-none overflow-hidden rounded-[inherit] ${className}`}>
      {state === "loading" && <span className="absolute inset-0 flex items-center justify-center">{fallback}</span>}
      <canvas ref={canvas} className={`block h-full w-full ${state === "drawn" ? "" : "opacity-0"}`} />
    </span>
  );
}
