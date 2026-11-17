"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Volume2 } from "lucide-react";
import type { KoshkaCopy } from "./copy";

/**
 * Ten seconds of the method, before anyone is asked for an account.
 *
 *   meet — tap each picture, hear its word
 *   ask  — hear "Where is the …?", tap the picture
 *   done — three words understood by ear, nothing translated
 *
 * It is the first lesson in miniature and uses the lesson's own pictures and
 * recorded clips (public/cards, public/audio), so what a visitor tries here
 * is what they get after signing up. Sound starts only on a tap.
 */

const CARDS = ["apple", "bread", "milk"] as const;
type CardId = (typeof CARDS)[number];
/**
 * The card art sits small inside a square of white. Each picture is zoomed and
 * re-centred on its drawing (centre x/y and longest side, in % of the file)
 * so all three fill their tiles alike.
 */
const ART: Record<CardId, { cx: number; cy: number; side: number }> = {
  apple: { cx: 52, cy: 46.5, side: 53 },
  bread: { cx: 53.5, cy: 43, side: 43 },
  milk: { cx: 50, cy: 56.5, side: 59 },
};
function frame(id: CardId): React.CSSProperties {
  const { cx, cy, side } = ART[id];
  const zoom = 100 / (side * 1.32);
  return {
    width: `${zoom * 100}%`,
    height: `${zoom * 100}%`,
    left: `${50 - cx * zoom}%`,
    top: `${50 - cy * zoom}%`,
  };
}

/** the order the three are asked for — not the order they sit in */
const ASK_ORDER: CardId[] = ["milk", "apple", "bread"];

type Phase = "meet" | "ask" | "done";

export function Taste({ copy, onDone }: { copy: KoshkaCopy; onDone?: () => void }) {
  const [phase, setPhase] = useState<Phase>("meet");
  const [heard, setHeard] = useState<CardId[]>([]);
  const [asked, setAsked] = useState(0);
  const [wrong, setWrong] = useState<CardId | null>(null);
  const [justRight, setJustRight] = useState<CardId | null>(null);
  const [live, setLive] = useState<CardId | null>(null);
  const [playing, setPlaying] = useState(false);

  const audio = useRef<HTMLAudioElement | null>(null);
  const timer = useRef<number | undefined>(undefined);

  useEffect(
    () => () => {
      window.clearTimeout(timer.current);
      audio.current?.pause();
    },
    []
  );

  /** One element for every clip: a phone unlocks sound per element, on a tap. */
  const play = useCallback((file: string, then?: () => void) => {
    const el = audio.current ?? new Audio();
    audio.current = el;
    el.onended = () => {
      setPlaying(false);
      then?.();
    };
    el.onerror = () => {
      setPlaying(false);
      then?.();
    };
    el.src = file;
    setPlaying(true);
    el.play().catch(() => {
      setPlaying(false);
      then?.();
    });
  }, []);

  const word = (id: CardId) => `/audio/${copy.learn}/${id}.mp3`;
  const question = (id: CardId) => `/audio/${copy.learn}/${id}-q.mp3`;
  const target = ASK_ORDER[asked];

  const tap = (id: CardId) => {
    window.clearTimeout(timer.current);

    if (phase === "meet") {
      const next = heard.includes(id) ? heard : [...heard, id];
      setHeard(next);
      setLive(id);
      play(word(id), () => {
        setLive(null);
        if (next.length === CARDS.length) {
          setPhase("ask");
          timer.current = window.setTimeout(() => play(question(ASK_ORDER[0])), 450);
        }
      });
      return;
    }

    if (phase === "ask") {
      if (id !== target) {
        setWrong(id);
        timer.current = window.setTimeout(() => {
          setWrong(null);
          play(question(target));
        }, 420);
        return;
      }
      setWrong(null);
      setJustRight(id);
      const nextAsked = asked + 1;
      play(word(id), () => {
        setJustRight(null);
        setAsked(nextAsked);
        if (nextAsked >= ASK_ORDER.length) {
          setPhase("done");
          onDone?.();
        } else {
          timer.current = window.setTimeout(() => play(question(ASK_ORDER[nextAsked])), 350);
        }
      });
      return;
    }

    // done: the pictures stay playable
    setLive(id);
    play(word(id), () => setLive(null));
  };

  const stateOf = (id: CardId): string | undefined => {
    if (wrong === id) return "wrong";
    if (justRight === id) return "right";
    if (live === id) return "live";
    if (phase === "meet" && heard.includes(id)) return "heard";
    return undefined;
  };

  const prompt =
    phase === "meet" ? copy.tasteMeet : phase === "done" ? copy.tasteDone : wrong ? copy.tasteWrong : copy.tasteAsk;

  return (
    <div className="kl-taste">
      <div className="kl-taste-head">
        <span className="kl-taste-title">{copy.tasteTitle}</span>
        <span className="kl-dots" aria-hidden>
          {ASK_ORDER.map((id, i) => (
            <i key={id} data-on={phase === "done" || i < asked} />
          ))}
        </span>
      </div>

      <p className="kl-prompt" aria-live="polite">
        {phase === "done" ? <strong>{prompt}</strong> : prompt}
      </p>

      <div className="kl-cards">
        {CARDS.map((id, i) => (
          <button
            key={id}
            type="button"
            className="kl-card"
            data-state={stateOf(id)}
            onClick={() => tap(id)}
            aria-label={`${copy.tasteCard} ${i + 1}`}
          >
            {/* the lesson's own card art; plain <img> like the rest of the app */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/cards/${id}.webp`} alt="" width={240} height={240} loading="eager" decoding="async" style={frame(id)} />
          </button>
        ))}
      </div>

      {phase === "ask" && (
        <button type="button" className="kl-again" onClick={() => play(question(target))} disabled={playing}>
          <Volume2 size={16} strokeWidth={2.4} aria-hidden />
          {copy.tasteAgain}
          <span className="kl-bars" data-on={playing} aria-hidden>
            <i />
            <i />
            <i />
          </span>
        </button>
      )}
    </div>
  );
}
