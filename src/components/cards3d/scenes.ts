/**
 * The cards. Each one is a small function that assembles kit parts into a
 * scene; a card that moves also returns `tick(t)` (t in seconds) and the
 * `period` of its loop. To change a picture, change the numbers here.
 *
 * Rules every card follows:
 *  - the picture alone carries the meaning: no letters, digits or labels;
 *  - one clear subject, standing on the ground, nothing decorative;
 *  - motion shows the meaning (a runner runs) — it never just wiggles.
 */

import * as THREE from "three";
import type { Card3DId } from "./ids";
import { C, SKIN, ball, blend, box, cone, cyl, ease, fourLegs, group, head, lathe, leaf, mat, mould, paint, person, pill, put, ring, slab, sweep, tube, turned } from "./kit";

export type Built = {
  root: THREE.Object3D;
  /** pose the scene for time t (seconds); omit for a still card */
  tick?: (t: number) => void;
  /** length of one loop in seconds */
  period?: number;
  /** where to look from, when the usual front-right-above does not suit (faces, people) */
  view?: [number, number, number];
};

/** Faces are met head-on; people from a little lower than objects, so legs read. */
const FACE_ON: [number, number, number] = [0.22, 0.1, 1];
const EYE_LEVEL: [number, number, number] = [0.5, 0.2, 0.85];

const TAU = Math.PI * 2;
/** 0→1→0 over one loop */
const wave = (t: number, period: number, phase = 0) => 0.5 - 0.5 * Math.cos(((t / period + phase) % 1) * TAU);
const swing = (t: number, period: number, phase = 0) => Math.sin((t / period + phase) * TAU);

/* --------------------------------- food ---------------------------------- */

function apple(): Built {
  // an apple's outline: a dimple underneath, broad shoulders, a hollow for the stalk
  const body = turned(
    [[0, 0.13], [0.1, 0.06], [0.3, 0], [0.5, 0.1], [0.63, 0.32], [0.67, 0.57], [0.61, 0.83], [0.47, 0.99], [0.3, 1.07], [0.15, 1.06], [0.05, 1.0], [0, 0.95]],
    C.red
  );
  mould(body, (pt) => {
    // five soft bumps under the apple, fading upward, and it is never perfectly round
    const around = Math.atan2(pt.z, pt.x);
    const low = 1 - ease(pt.y, 0.05, 0.6);
    const k = 1 + 0.035 * Math.cos(5 * around) * low;
    pt.x *= k * 1.02;
    pt.z *= k * 0.97;
  });
  paint(
    body,
    (pt) => {
      const r = Math.hypot(pt.x, pt.z);
      const around = Math.atan2(pt.z, pt.x);
      // yellow-green in the stalk hollow and in one sun-shy patch on the side
      const hollow = (1 - ease(r, 0.05, 0.34)) * ease(pt.y, 0.85, 1.0);
      const patch = ease(Math.cos(around - 2.2), 0.35, 1) * (1 - Math.abs(pt.y - 0.5) / 0.55) * 0.75;
      const streak = 0.06 * Math.sin(around * 23 + pt.y * 3);
      return blend("#d8261c", "#e9d15a", Math.max(hollow, patch) + streak);
    },
    0.26
  );
  const stalk = sweep([[0, 0.94, 0], [0.01, 1.08, 0.01], [0.07, 1.22, 0.02], [0.13, 1.3, 0.02]], (u) => 0.026 + 0.016 * u, C.woodDark, { rough: 0.8 });
  const blade = put(leaf(0.46, 0.15, C.leaf), 0.03, 1.1, 0.02, -0.5, -0.35, 0.42);
  return { root: group(body, stalk, blade) };
}

function banana(): Built {
  // lying on its side: the path curves, the thickness swells in the middle and
  // tapers to a stalk at one end and a blunt tip at the other
  const path: [number, number, number][] = [];
  for (let i = 0; i <= 10; i++) {
    const a = -1.12 + (i / 10) * 2.24;
    path.push([Math.sin(a) * 1.0, 0.2 + (1 - Math.cos(a)) * 0.2, (1 - Math.cos(a)) * -0.62]);
  }
  const girth = (u: number) => 0.06 + 0.135 * ease(u, 0.02, 0.2) * (1 - 0.72 * ease(u, 0.84, 1));
  const body = sweep(path, girth, C.lemon, { lobes: 5, lobeDepth: 0.055 });
  const span = path[path.length - 1][0] - path[0][0];
  paint(
    body,
    (pt) => {
      const u = (pt.x - path[0][0]) / span;
      const green = 1 - ease(u, 0.02, 0.2);
      const tip = ease(u, 0.955, 0.99);
      const base = blend("#ffd93b", "#9cc13b", green * 0.75);
      return base.lerp(new THREE.Color("#5a3b1c"), tip);
    },
    0.5
  );
  const [x0, y0, z0] = path[0];
  const stalk = sweep([[x0 + 0.02, y0, z0], [x0 - 0.12, y0 + 0.05, z0 - 0.06], [x0 - 0.24, y0 + 0.12, z0 - 0.11]], (u) => 0.062 - 0.012 * u, "#8a9a3a", { rough: 0.8 });
  const cut = put(ball(0.052, C.woodDark, { rough: 0.9 }), x0 - 0.25, y0 + 0.125, z0 - 0.115, 0, 0, 0, [1, 1, 0.7]);
  return { root: group(body, stalk, cut) };
}

function egg(): Built {
  const profile: [number, number][] = [];
  for (let i = 0; i <= 24; i++) {
    const a = (i / 24) * Math.PI;
    profile.push([Math.sin(a) * (0.44 - 0.07 * (1 - Math.cos(a))), 0.57 - 0.57 * Math.cos(a)]);
  }
  const shell = lathe(profile, C.cream, { rough: 0.5 });
  // lying on its side, the way an egg rests
  return { root: group(put(shell, 0.5, 0.41, 0, 0, 0, Math.PI / 2 - 0.12)) };
}

function cheese(): Built {
  const wedge = slab([[0, 0], [1.5, 0], [0, 0.82]], 0.85, C.cheese, 0.04, { rough: 0.6 });
  put(wedge, -0.62, 0.05, -0.42);
  const holes = group();
  const hole = (x: number, y: number, r: number) => put(ball(r, C.cheeseDark, { rough: 0.8 }), x, y, 0.49, 0, 0, 0, [1, 1, 0.3]);
  holes.add(hole(-0.38, 0.5, 0.1), hole(-0.1, 0.24, 0.13), hole(0.32, 0.2, 0.08), hole(-0.42, 0.2, 0.06));
  // one on the sloping top, too
  holes.add(put(ball(0.1, C.cheeseDark, { rough: 0.8 }), 0.05, 0.54, 0.1, 0, 0, -0.5, [1, 0.3, 1]));
  return { root: group(wedge, holes) };
}

function milk(): Built {
  const glass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.43, 0.34, 1.15, 48, 1, true),
    mat(C.white, { rough: 0.15, opacity: 0.3, side: THREE.DoubleSide })
  );
  put(glass, 0, 0.6, 0);
  const base = put(cyl(0.34, 0.34, 0.05, C.white, { rough: 0.15, opacity: 0.45 }), 0, 0.03, 0);
  const drink = put(cyl(0.405, 0.335, 0.86, C.white, { rough: 0.55 }), 0, 0.48, 0);
  const rim = put(ring(0.43, 0.014, C.white, TAU, { rough: 0.2, opacity: 0.7 }), 0, 1.175, 0, Math.PI / 2);
  return { root: group(base, drink, glass, rim) };
}

function bread(): Built {
  // the outline everyone knows as bread: a square loaf with a risen, overhanging top
  const slice: [number, number][] = [
    [-0.44, 0], [0.44, 0], [0.44, 0.5], [0.53, 0.62], [0.52, 0.78], [0.4, 0.91], [0.2, 0.97],
    [0, 0.99], [-0.2, 0.97], [-0.4, 0.91], [-0.52, 0.78], [-0.53, 0.62], [-0.44, 0.5],
  ];
  const smaller = slice.map(([x, y]) => [x * 0.9, 0.05 + y * 0.9] as [number, number]);
  const loaf = put(slab(slice, 1.25, C.crust, 0.05, { rough: 0.9 }), 0, 0.05, -0.8);
  const face = put(slab(smaller, 0.02, C.crumb, 0, { rough: 1 }), 0, 0.05, 0.495);
  // one slice cut and leaning against the loaf
  const cutCrust = slab(slice, 0.13, C.crust, 0.03, { rough: 0.9 });
  const cutCrumb = put(slab(smaller, 0.02, C.crumb, 0, { rough: 1 }), 0, 0, 0.15);
  const leaning = put(group(cutCrust, cutCrumb), 0.02, 0.04, 0.62, -0.42, 0, 0);
  // turned so the long side shows as well as the cut face
  return { root: put(group(loaf, face, leaning), 0, 0, 0, 0, 0.95, 0) };
}

function tomato(): Built {
  const body = ball(0.64, C.red);
  mould(body, (pt) => {
    const around = Math.atan2(pt.z, pt.x);
    const up = pt.y / 0.64;
    // gentle ribs that are strongest at the shoulders, a squashed height, a hollow on top
    const k = 1 + 0.05 * Math.cos(5 * around + 0.4) * ease(up, -0.3, 0.9);
    pt.x *= k;
    pt.z *= k;
    pt.y *= 0.8;
    const r = Math.hypot(pt.x, pt.z);
    if (up > 0) pt.y -= 0.15 * (1 - ease(r, 0, 0.3));
    pt.y += 0.52;
  });
  paint(body, (pt) => blend("#e02b20", "#ff7a2e", (1 - ease(pt.y, 0.0, 0.5)) * 0.4), 0.22);
  const crown = group();
  for (let i = 0; i < 5; i++) {
    const sepal = put(leaf(0.4, 0.085, C.leafDark), 0, 0, 0, 0, 0, -0.42);
    crown.add(put(group(sepal), 0, 0, 0, 0, (i / 5) * TAU + 0.3, 0));
  }
  put(crown, 0, 0.93, 0);
  const stalk = sweep([[0, 0.9, 0], [0.01, 1.02, 0], [0.05, 1.12, 0.02]], (u) => 0.04 - 0.008 * u, C.leafDark, { rough: 0.8 });
  return { root: group(body, crown, stalk) };
}

function fish(): Built {
  const swimmer = group();
  swimmer.add(put(ball(0.6, C.orange, { rough: 0.4 }), 0, 0, 0, 0, 0, 0, [1.25, 0.72, 0.42]));
  swimmer.add(put(ball(0.45, C.amber, { rough: 0.5 }), 0.05, -0.14, 0, 0, 0, 0, [1.2, 0.5, 0.4]));
  const tail = put(new THREE.Group(), -0.7, 0, 0);
  tail.add(put(cone(0.36, 0.5, C.orange), -0.18, 0, 0, 0, 0, -Math.PI / 2, [1, 1, 0.18]));
  swimmer.add(tail);
  swimmer.add(put(cone(0.2, 0.34, C.coral), -0.05, 0.42, 0, 0, 0, 0.5, [1, 1, 0.15]));
  swimmer.add(put(cone(0.13, 0.26, C.coral), 0.1, -0.2, 0.22, 0.9, 0, 2.3, [1, 1, 0.2]));
  const eye = put(ball(0.085, C.white), 0.47, 0.1, 0.19, 0, 0, 0, [0.8, 1, 0.6]);
  eye.add(put(ball(0.045, C.ink, { rough: 0.2 }), 0.02, 0, 0.05));
  swimmer.add(eye);
  put(swimmer, 0, 0.85, 0, 0, -0.35, 0);
  return {
    root: group(swimmer),
    period: 2.4,
    tick: (t) => {
      tail.rotation.y = swing(t, 0.6) * 0.5;
      swimmer.position.y = 0.85 + swing(t, 2.4) * 0.05;
      swimmer.rotation.z = swing(t, 2.4, 0.25) * 0.04;
    },
  };
}

/* --------------------------------- home ---------------------------------- */

function cup(): Built {
  const saucer = put(cyl(0.78, 0.6, 0.07, C.cream, { rough: 0.4 }), 0, 0.035, 0);
  const body = put(cyl(0.46, 0.34, 0.66, C.violet, { rough: 0.35 }), 0, 0.42, 0);
  const tea = put(cyl(0.42, 0.42, 0.02, C.tea, { rough: 0.25 }), 0, 0.745, 0);
  const handle = put(ring(0.19, 0.05, C.violet, Math.PI * 1.25, { rough: 0.35 }), 0.43, 0.42, 0, 0, 0, -Math.PI * 0.62);
  return { root: group(saucer, body, tea, handle) };
}

function chair(): Built {
  const root = group();
  root.add(put(box(0.92, 0.1, 0.9, C.wood, 0.04), 0, 0.78, 0));
  for (const [x, z] of [[-0.38, 0.36], [0.38, 0.36]] as const) root.add(put(cyl(0.05, 0.042, 0.76, C.woodDark), x, 0.38, z));
  for (const x of [-0.38, 0.38]) root.add(put(cyl(0.05, 0.042, 1.72, C.woodDark), x, 0.86, -0.38));
  root.add(put(box(0.86, 0.42, 0.08, C.wood, 0.04), 0, 1.42, -0.38));
  root.add(put(box(0.78, 0.07, 0.06, C.wood, 0.03), 0, 1.0, -0.38));
  return { root };
}

function table(): Built {
  const root = group();
  root.add(put(box(1.9, 0.11, 1.15, C.wood, 0.05), 0, 1.0, 0));
  for (const x of [-0.82, 0.82]) for (const z of [-0.45, 0.45]) root.add(put(cyl(0.06, 0.05, 0.96, C.woodDark), x, 0.48, z));
  root.add(put(box(1.6, 0.1, 0.05, C.woodDark, 0.02), 0, 0.9, 0.45));
  return { root };
}

/* -------------------------------- animals -------------------------------- */

function dog(): Built {
  const d = fourLegs("dog", C.fur, C.furLight);
  put(d.root, 0, 0, 0, 0, -0.45, 0);
  return {
    root: group(d.root),
    period: 1.2,
    tick: (t) => {
      d.tail.rotation.x = swing(t, 0.3) * 0.6;
      d.head.rotation.x = swing(t, 1.2) * 0.07;
    },
  };
}

function cat(): Built {
  const c = fourLegs("cat", C.furGrey, C.furLight);
  put(c.root, 0, 0, 0, 0, -0.45, 0);
  return {
    root: group(c.root),
    period: 3,
    tick: (t) => {
      c.tail.rotation.x = swing(t, 3) * 0.35;
      c.head.rotation.z = swing(t, 3, 0.2) * 0.06;
    },
  };
}

/* -------------------------------- feelings ------------------------------- */

/** Head and shoulders: the face is the whole card. */
function bust(mood: Parameters<typeof head>[1], variant: number, shirt: string) {
  const h = head(0.74, mood, variant);
  put(h.root, 0, 1.28, 0);
  const shoulders = put(ball(0.62, shirt), 0, 0.12, 0, 0, 0, 0, [1.3, 0.72, 0.78]);
  const neck = put(pill(0.17, 0.44, SKIN[variant % SKIN.length], { rough: 0.8 }), 0, 0.62, 0);
  return { root: group(shoulders, neck, h.root), head: h.root, face: h.face };
}

function happy(): Built {
  const b = bust("happy", 1, C.lime);
  return {
    root: b.root,
    view: FACE_ON,
    period: 1.6,
    tick: (t) => {
      const up = wave(t, 0.8);
      b.head.position.y = 1.28 + up * 0.06;
      b.head.rotation.z = swing(t, 1.6) * 0.09;
    },
  };
}

function sad(): Built {
  const b = bust("sad", 2, C.sky);
  const tear = ball(0.07, C.sky, { rough: 0.15, opacity: 0.9 });
  b.head.add(tear);
  return {
    root: b.root,
    view: FACE_ON,
    period: 3,
    tick: (t) => {
      b.head.rotation.x = 0.22 + wave(t, 3) * 0.06;
      const fall = (t / 3) % 1;
      // a tear gathers under the eye, runs down the cheek, and is gone
      tear.position.set(0.3, -0.02 - fall * 0.52, 0.66 - fall * fall * 0.18);
      tear.scale.set(0.8, 1.25, 0.7).multiplyScalar(fall < 0.1 ? fall * 10 : fall > 0.85 ? (1 - fall) / 0.15 : 1);
    },
  };
}

function angry(): Built {
  const b = bust("angry", 0, C.coral);
  return {
    root: b.root,
    view: FACE_ON,
    period: 1.2,
    tick: (t) => {
      // a tight tremble, then stillness: held-in anger
      const burst = (t / 1.2) % 1 < 0.45 ? 1 : 0;
      b.head.rotation.z = Math.sin(t * 38) * 0.025 * burst;
      b.head.rotation.x = 0.12;
    },
  };
}

function surprised(): Built {
  const b = bust("surprised", 3, C.amber);
  return {
    root: b.root,
    view: FACE_ON,
    period: 2.2,
    tick: (t) => {
      const jolt = Math.max(0, 1 - ((t / 2.2) % 1) * 5);
      b.head.position.y = 1.28 + jolt * 0.1;
      b.head.rotation.x = -0.12 - jolt * 0.1;
      for (const brow of b.face.brows) brow.position.y = 0.74 * (0.1 + 0.34) + jolt * 0.05;
    },
  };
}

/* --------------------------------- actions ------------------------------- */

function run(): Built {
  const p = person({ mood: "happy", variant: 1, shirt: C.orange, pants: C.violet });
  p.root.rotation.y = 0.75;
  return {
    root: group(p.root),
    view: EYE_LEVEL,
    period: 0.7,
    tick: (t) => {
      const s = swing(t, 0.7);
      p.legL.upper.rotation.x = -s * 0.95;
      p.legR.upper.rotation.x = s * 0.95;
      p.legL.lower.rotation.x = 0.25 + Math.max(0, s) * 1.25;
      p.legR.lower.rotation.x = 0.25 + Math.max(0, -s) * 1.25;
      p.armL.upper.rotation.x = s * 0.95;
      p.armR.upper.rotation.x = -s * 0.95;
      p.armL.lower.rotation.x = -1.25;
      p.armR.lower.rotation.x = -1.25;
      p.torso.rotation.x = 0.24;
      p.root.position.y = Math.abs(Math.cos((t / 0.7) * TAU)) * 0.09;
    },
  };
}

function jump(): Built {
  const p = person({ mood: "happy", variant: 3, shirt: C.mint, pants: C.ink });
  p.root.rotation.y = 0.5;
  return {
    root: group(p.root),
    view: EYE_LEVEL,
    period: 1.5,
    tick: (t) => {
      const u = (t / 1.5) % 1;
      // crouch (0–0.25), fly (0.25–0.8), land (0.8–1)
      const crouch = u < 0.25 ? Math.sin((u / 0.25) * Math.PI) : u > 0.8 ? Math.sin(((u - 0.8) / 0.2) * Math.PI) * 0.6 : 0;
      const air = u >= 0.25 && u <= 0.8 ? Math.sin(((u - 0.25) / 0.55) * Math.PI) : 0;
      p.root.position.y = air * 0.95 - crouch * 0.26;
      for (const leg of [p.legL, p.legR]) {
        leg.upper.rotation.x = -crouch * 0.95 - air * 0.35;
        leg.lower.rotation.x = crouch * 1.7 + air * 0.6;
      }
      for (const [arm, side] of [[p.armL, -1], [p.armR, 1]] as const) {
        arm.upper.rotation.x = crouch * 0.7 - air * 2.7;
        arm.upper.rotation.z = side * (0.12 + air * 0.25);
        arm.lower.rotation.x = -0.15;
      }
      p.torso.rotation.x = crouch * 0.3;
    },
  };
}

function sleep(): Built {
  const root = group();
  // a bed: frame, mattress, pillow — and someone tucked in
  root.add(put(box(2.5, 0.22, 1.25, C.woodDark, 0.05), 0, 0.2, 0));
  root.add(put(box(0.12, 0.85, 1.25, C.wood, 0.05), -1.24, 0.5, 0));
  root.add(put(box(2.36, 0.24, 1.14, C.cream, 0.1), 0, 0.42, 0));
  root.add(put(box(0.62, 0.16, 0.86, C.white, 0.08), -0.82, 0.6, 0));
  const sleeper = head(0.36, "asleep", 2);
  put(sleeper.root, -0.78, 0.86, 0, -Math.PI / 2 + 0.25, 0, Math.PI / 2 - 0.2);
  const blanket = put(ball(0.6, C.violetSoft, { rough: 0.95 }), 0.28, 0.58, 0, 0, 0, 0, [1.55, 0.42, 0.92]);
  root.add(sleeper.root, blanket);
  return {
    root,
    period: 4,
    tick: (t) => {
      const breath = wave(t, 4);
      blanket.scale.set(1.55, 0.42 + breath * 0.07, 0.92);
      sleeper.root.position.y = 0.86 + breath * 0.012;
    },
  };
}

function drink(): Built {
  const p = person({ mood: "calm", variant: 0, shirt: C.sky, pants: C.ink });
  p.root.rotation.y = 0.55;
  const glass = group(
    put(cyl(0.15, 0.12, 0.4, C.white, { rough: 0.15, opacity: 0.42 }), 0, 0, 0),
    put(cyl(0.132, 0.11, 0.27, C.sky, { rough: 0.3, opacity: 0.9 }), 0, -0.055, 0)
  );
  put(glass, 0, -0.03, 0.17, Math.PI / 2);
  p.handR.add(glass);
  return {
    root: group(p.root),
    view: EYE_LEVEL,
    period: 3,
    tick: (t) => {
      const u = (t / 3) % 1;
      // lift (0–0.3), sip (0.3–0.7), lower (0.7–1)
      const lift = u < 0.3 ? u / 0.3 : u < 0.7 ? 1 : 1 - (u - 0.7) / 0.3;
      const ease = lift * lift * (3 - 2 * lift);
      p.armR.upper.rotation.x = -ease * 1.0;
      p.armR.upper.rotation.z = 0.12 - ease * 0.1;
      p.armR.lower.rotation.x = -0.35 - ease * 1.75;
      p.head.rotation.x = -ease * 0.3;
      glass.rotation.x = Math.PI / 2 - ease * 0.55;
    },
  };
}

/* -------------------------------- registry ------------------------------- */

export const SCENES: Record<Card3DId, () => Built> = {
  apple,
  banana,
  egg,
  cheese,
  milk,
  bread,
  tomato,
  fish,
  cup,
  chair,
  table,
  dog,
  cat,
  "emo-happy": happy,
  "emo-sad": sad,
  "emo-angry": angry,
  "emo-surprised": surprised,
  run,
  jump,
  sleep,
  drink,
};
