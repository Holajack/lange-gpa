/**
 * The card kit — the small set of parts every picture card is built from.
 *
 * Cards are drawn in code (Three.js), not generated: a card is a function that
 * assembles these parts into a little scene. Keeping the parts few and the
 * palette fixed is what makes a thousand cards look like one family — and
 * what makes any card easy to adjust: change a number, the picture changes.
 *
 * Conventions: one unit ≈ a hand-span; things stand on the ground at y = 0,
 * centred on x = z = 0, facing +z (the camera looks from front-right, above).
 */

import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/** The palette: Nuri's own colours first, then the naturals objects need. */
export const C = {
  orange: "#ff8a1e",
  amber: "#ffb52e",
  lemon: "#ffd234",
  lime: "#b8f03c",
  mint: "#3ddc84",
  violet: "#7c5cff",
  violetSoft: "#a78bfa",
  coral: "#ff5d5d",
  ink: "#2a2118",
  white: "#ffffff",
  cream: "#f6ead7",
  red: "#e23d32",
  leaf: "#4cae4f",
  leafDark: "#2f8a3d",
  wood: "#c08a55",
  woodDark: "#8d5c36",
  crust: "#d6924a",
  crumb: "#f3dcae",
  cheese: "#ffc93c",
  cheeseDark: "#e8a51e",
  tea: "#b5651d",
  sky: "#6ec3f4",
  pink: "#ff9bb0",
  grey: "#b9b5ae",
  fur: "#c98b4f",
  furDark: "#8a5a33",
  furGrey: "#8f949c",
  furLight: "#f3e4cc",
} as const;

export const SKIN = ["#f1c7a0", "#d9a273", "#a9713f", "#7b4a26"];
export const HAIR = ["#2a2118", "#5b3a22", "#c88a3c", "#191512"];

type MatOpts = { rough?: number; opacity?: number; side?: THREE.Side };
type P3 = [number, number, number];

const mats = new Map<string, THREE.MeshStandardMaterial>();

/** One shared material per colour + finish. */
export function mat(color: string, o: MatOpts = {}): THREE.MeshStandardMaterial {
  const key = `${color}|${o.rough ?? 0.7}|${o.opacity ?? 1}|${o.side ?? 0}`;
  let found = mats.get(key);
  if (!found) {
    found = new THREE.MeshStandardMaterial({
      color: new THREE.Color(color),
      roughness: o.rough ?? 0.7,
      metalness: 0,
      transparent: (o.opacity ?? 1) < 1,
      opacity: o.opacity ?? 1,
      side: o.side ?? THREE.FrontSide,
    });
    mats.set(key, found);
  }
  return found;
}

const mesh = (geo: THREE.BufferGeometry, color: string, o?: MatOpts) => new THREE.Mesh(geo, mat(color, o));

export const ball = (r: number, color: string, o?: MatOpts) => mesh(new THREE.SphereGeometry(r, 44, 30), color, o);
export const box = (w: number, h: number, d: number, color: string, round = 0.05, o?: MatOpts) =>
  mesh(new RoundedBoxGeometry(w, h, d, 4, Math.max(0.001, Math.min(round, w / 2, h / 2, d / 2) - 0.0005)), color, o);
export const cyl = (top: number, bottom: number, h: number, color: string, o?: MatOpts) =>
  mesh(new THREE.CylinderGeometry(top, bottom, h, 44), color, o);
export const cone = (r: number, h: number, color: string, o?: MatOpts) => mesh(new THREE.ConeGeometry(r, h, 40), color, o);
/** A pill: total length `len` including its round ends. */
export const pill = (r: number, len: number, color: string, o?: MatOpts) =>
  mesh(new THREE.CapsuleGeometry(r, Math.max(0.001, len - 2 * r), 10, 28), color, o);
export const ring = (R: number, r: number, color: string, arc = Math.PI * 2, o?: MatOpts) =>
  mesh(new THREE.TorusGeometry(R, r, 18, 56, arc), color, o);
/** Spin a profile ([radius, height] pairs, bottom to top) around the upright axis. */
export const lathe = (profile: [number, number][], color: string, o?: MatOpts) =>
  mesh(new THREE.LatheGeometry(profile.map(([x, y]) => new THREE.Vector2(x, y)), 56), color, o);
/** A round rope through the given points. */
export const tube = (points: P3[], r: number, color: string, o?: MatOpts) =>
  mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))), 64, r, 16, false),
    color,
    o
  );
/** A flat outline pushed into depth: [x, y] corners, then how thick. */
export function slab(outline: [number, number][], depth: number, color: string, bevel = 0.04, o?: MatOpts) {
  const shape = new THREE.Shape(outline.map(([x, y]) => new THREE.Vector2(x, y)));
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: bevel > 0,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 4,
  });
  return mesh(geo, color, o);
}

/* --------------------- organic shapes: profiles, sweeps, paint --------------------- */
/* Primitives make furniture. Fruit, loaves and limbs need a drawn outline, a
   thickness that changes along the way, and colour that shifts across the
   surface — these four tools are for that. */

/** A smooth outline through a few [radius, height] points, spun around the upright axis. */
export function turned(outline: [number, number][], color: string, o?: MatOpts) {
  const curve = new THREE.SplineCurve(outline.map(([x, y]) => new THREE.Vector2(x, y)));
  const profile = curve.getPoints(56).map((pt) => new THREE.Vector2(Math.max(0, pt.x), pt.y));
  return mesh(new THREE.LatheGeometry(profile, 72), color, o);
}

/**
 * Sweep a round cross-section along a path. `radiusAt(u)` (u from 0 to 1 along
 * the path) lets it swell and taper; `lobes` gives it soft edges, like a banana.
 */
export function sweep(
  path: P3[],
  radiusAt: (u: number) => number,
  color: string,
  o: MatOpts & { lobes?: number; lobeDepth?: number } = {}
) {
  const curve = new THREE.CatmullRomCurve3(path.map((pt) => new THREE.Vector3(...pt)));
  const rings = 72;
  const sides = 28;
  const frames = curve.computeFrenetFrames(rings, false);
  const pos: number[] = [];
  const idx: number[] = [];
  const at = new THREE.Vector3();
  for (let i = 0; i <= rings; i++) {
    const u = i / rings;
    curve.getPointAt(u, at);
    const r = Math.max(0.0005, radiusAt(u));
    for (let j = 0; j < sides; j++) {
      const a = (j / sides) * Math.PI * 2;
      const k = r * (1 + (o.lobeDepth ?? 0) * Math.cos((o.lobes ?? 0) * a));
      const n = frames.normals[i];
      const b = frames.binormals[i];
      pos.push(
        at.x + (n.x * Math.cos(a) + b.x * Math.sin(a)) * k,
        at.y + (n.y * Math.cos(a) + b.y * Math.sin(a)) * k,
        at.z + (n.z * Math.cos(a) + b.z * Math.sin(a)) * k
      );
    }
  }
  for (let i = 0; i < rings; i++) {
    for (let j = 0; j < sides; j++) {
      const a = i * sides + j;
      const d = i * sides + ((j + 1) % sides);
      const b = a + sides;
      const c = d + sides;
      idx.push(a, d, b, b, d, c);
    }
  }
  // close both ends with a point
  const startAt = pos.length / 3;
  curve.getPointAt(0, at);
  pos.push(at.x, at.y, at.z);
  curve.getPointAt(1, at);
  pos.push(at.x, at.y, at.z);
  for (let j = 0; j < sides; j++) {
    idx.push(startAt, (j + 1) % sides, j);
    idx.push(startAt + 1, rings * sides + j, rings * sides + ((j + 1) % sides));
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return mesh(geo, color, o);
}

/** Reshape a part point by point (in its own space), keeping its shading smooth. */
export function mould(part: THREE.Mesh, move: (pt: THREE.Vector3) => void): THREE.Mesh {
  let geo = part.geometry;
  geo.deleteAttribute("uv");
  geo.deleteAttribute("normal");
  geo = mergeVertices(geo, 1e-4);
  const at = geo.attributes.position;
  const pt = new THREE.Vector3();
  for (let i = 0; i < at.count; i++) {
    pt.fromBufferAttribute(at, i);
    move(pt);
    at.setXYZ(i, pt.x, pt.y, pt.z);
  }
  geo.computeVertexNormals();
  part.geometry = geo;
  return part;
}

/** Colour a part across its surface: `shade` is asked for every point's colour. */
export function paint(part: THREE.Mesh, shade: (pt: THREE.Vector3) => THREE.Color, rough = 0.45): THREE.Mesh {
  const at = part.geometry.attributes.position;
  const colors = new Float32Array(at.count * 3);
  const pt = new THREE.Vector3();
  for (let i = 0; i < at.count; i++) {
    pt.fromBufferAttribute(at, i);
    const c = shade(pt);
    colors.set([c.r, c.g, c.b], i * 3);
  }
  part.geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  part.material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: rough, metalness: 0 });
  return part;
}

/** Mix two palette colours; t = 0 gives the first, 1 the second. */
export const blend = (a: string, b: string, t: number) => new THREE.Color(a).lerp(new THREE.Color(b), Math.min(1, Math.max(0, t)));
/** 0 below `from`, 1 above `to`, eased between. */
export const ease = (x: number, from: number, to: number) => THREE.MathUtils.smoothstep(x, from, to);

/** A leaf lying in the flat, stalk at the origin, tip along +x, folded along its rib. */
export function leaf(length: number, width: number, color: string) {
  const outline = new THREE.Shape();
  outline.moveTo(0, 0);
  outline.bezierCurveTo(length * 0.25, width, length * 0.72, width * 0.8, length, 0);
  outline.bezierCurveTo(length * 0.72, -width * 0.8, length * 0.25, -width, 0, 0);
  const part = mesh(new THREE.ShapeGeometry(outline, 18), color, { rough: 0.6, side: THREE.DoubleSide });
  mould(part, (pt) => {
    pt.z = Math.abs(pt.y) * 0.55 - (pt.x / length) ** 2 * length * 0.22;
  });
  return part;
}

/** Place (and optionally turn and size) a part; returns it, so calls nest. */
export function put<T extends THREE.Object3D>(
  part: T,
  x = 0,
  y = 0,
  z = 0,
  rx = 0,
  ry = 0,
  rz = 0,
  s: number | P3 = 1
): T {
  part.position.set(x, y, z);
  part.rotation.set(rx, ry, rz);
  if (typeof s === "number") part.scale.setScalar(s);
  else part.scale.set(...s);
  return part;
}

export function group(...parts: THREE.Object3D[]): THREE.Group {
  const g = new THREE.Group();
  if (parts.length) g.add(...parts);
  return g;
}

/* --------------------------------- faces --------------------------------- */

export type Mood = "happy" | "sad" | "angry" | "surprised" | "calm" | "asleep";

export type Face = { root: THREE.Group; eyes: THREE.Object3D[]; brows: THREE.Object3D[]; mouth: THREE.Object3D };

/** A face for a head of radius R whose front is +z. */
export function face(R: number, mood: Mood, hair: string): Face {
  const root = new THREE.Group();
  const onHead = (x: number, y: number) => Math.sqrt(Math.max(0.0001, R * R - x * x - y * y));
  const eyeX = R * 0.36;
  const eyeY = R * 0.1;

  const eyes = [-1, 1].map((side) => {
    if (mood === "asleep" || mood === "happy") {
      // closed, curved: a sleeping eye smiles downward, a laughing one upward
      const lid = ring(R * 0.11, R * 0.028, C.ink, Math.PI);
      return put(lid, side * eyeX, eyeY, onHead(eyeX, eyeY) + 0.005, 0, 0, mood === "asleep" ? Math.PI : 0);
    }
    const eye = ball(R * (mood === "surprised" ? 0.13 : 0.105), C.ink, { rough: 0.25 });
    put(eye, side * eyeX, eyeY, onHead(eyeX, eyeY) - R * 0.02, 0, 0, 0, [1, mood === "angry" ? 0.9 : 1.25, 0.55]);
    const glint = put(ball(R * 0.03, C.white, { rough: 0.2 }), R * 0.03, R * 0.05, R * 0.06);
    eye.add(glint);
    return eye;
  });

  // brows: sad lifts the inner ends, angry drops them, surprise raises both
  const tilt = mood === "sad" ? 0.38 : mood === "angry" ? -0.45 : mood === "happy" ? -0.08 : 0;
  const lift = mood === "surprised" ? 0.34 : mood === "angry" ? 0.2 : 0.27;
  const brows = [-1, 1].map((side) => {
    const brow = box(R * 0.27, R * 0.055, R * 0.06, hair, 0.02);
    const by = eyeY + R * lift;
    return put(brow, side * eyeX, by, onHead(eyeX, by) + 0.01, 0, 0, -side * tilt);
  });

  const my = -R * 0.36;
  const mz = onHead(0, my);
  let mouth: THREE.Object3D;
  if (mood === "surprised") mouth = put(ball(R * 0.12, C.ink, { rough: 0.4 }), 0, my - R * 0.04, mz - R * 0.04, 0, 0, 0, [1, 1.25, 0.5]);
  else if (mood === "sad") mouth = put(ring(R * 0.17, R * 0.032, C.ink, Math.PI), 0, my - R * 0.16, mz - R * 0.01);
  else if (mood === "angry") mouth = put(ring(R * 0.13, R * 0.032, C.ink, Math.PI), 0, my - R * 0.12, mz);
  else mouth = put(ring(R * (mood === "happy" ? 0.2 : 0.11), R * 0.032, C.ink, Math.PI), 0, my + R * 0.06, mz + 0.005, 0, 0, Math.PI);

  root.add(...eyes, ...brows, mouth);
  if (mood === "happy" || mood === "calm" || mood === "asleep") {
    for (const side of [-1, 1]) {
      const cx = side * R * 0.56;
      const cy = -R * 0.2;
      root.add(put(ball(R * 0.11, C.pink, { rough: 0.9, opacity: 0.75 }), cx, cy, onHead(cx, cy) - R * 0.06, 0, 0, 0, [1, 0.7, 0.4]));
    }
  }
  return { root, eyes, brows, mouth };
}

/** A head: skin, a cap of hair, ears, and a face. Its centre is the origin. */
export function head(R: number, mood: Mood, variant = 0): { root: THREE.Group; face: Face } {
  const skin = SKIN[variant % SKIN.length];
  const hair = HAIR[(variant + 1) % HAIR.length];
  const root = new THREE.Group();
  root.add(ball(R, skin, { rough: 0.8 }));
  // hair sits back off the forehead so the brows — half of every expression — stay in view
  const cap = new THREE.Mesh(new THREE.SphereGeometry(R * 1.05, 44, 22, 0, Math.PI * 2, 0, Math.PI * 0.46), mat(hair, { rough: 0.9 }));
  root.add(put(cap, 0, R * 0.02, -R * 0.05, -0.62));
  for (const side of [-1, 1]) root.add(put(ball(R * 0.16, skin, { rough: 0.8 }), side * R * 0.97, -R * 0.02, 0, 0, 0, 0, [0.6, 1, 0.8]));
  const f = face(R, mood, hair);
  root.add(f.root);
  return { root, face: f };
}

/* -------------------------------- a person -------------------------------- */

export type Limb = { upper: THREE.Group; lower: THREE.Group };

export type Person = {
  root: THREE.Group;
  /** everything above the hips; lean and bob this */
  torso: THREE.Group;
  head: THREE.Group;
  face: Face;
  armL: Limb;
  armR: Limb;
  legL: Limb;
  legR: Limb;
  /** the right hand, to hold things in */
  handR: THREE.Group;
};

/** Two-part limb hanging from its pivot; swing `upper`, bend `lower`. */
function limb(upperLen: number, lowerLen: number, r: number, color: string, lowerColor: string, end: THREE.Object3D): Limb {
  const upper = new THREE.Group();
  upper.add(put(pill(r, upperLen, color), 0, -upperLen / 2, 0));
  const lower = put(new THREE.Group(), 0, -upperLen + r * 0.4, 0);
  lower.add(put(pill(r * 0.92, lowerLen, lowerColor), 0, -lowerLen / 2, 0));
  lower.add(put(end, 0, -lowerLen, 0));
  upper.add(lower);
  return { upper, lower };
}

/**
 * A small, big-headed person standing on the ground, facing +z.
 * `variant` picks skin and hair; `shirt` and `pants` take palette colours.
 */
export function person(o: { mood?: Mood; variant?: number; shirt?: string; pants?: string } = {}): Person {
  const variant = o.variant ?? 0;
  const skin = SKIN[variant % SKIN.length];
  const shirt = o.shirt ?? C.violet;
  const pants = o.pants ?? C.ink;
  const root = new THREE.Group();
  const hipY = 0.92;

  const shoe = () => put(pill(0.1, 0.3, C.ink, { rough: 0.6 }), 0, 0.02, 0.07, Math.PI / 2);
  const legL = limb(0.46, 0.44, 0.115, pants, pants, shoe());
  const legR = limb(0.46, 0.44, 0.115, pants, pants, shoe());
  put(legL.upper, -0.18, hipY, 0);
  put(legR.upper, 0.18, hipY, 0);

  const torso = put(new THREE.Group(), 0, hipY, 0);
  torso.add(put(pill(0.31, 0.86, shirt), 0, 0.36, 0));
  torso.add(put(pill(0.3, 0.62, pants), 0, 0.02, 0, 0, 0, Math.PI / 2, [0.5, 1, 0.95]));

  const hand = () => ball(0.1, skin, { rough: 0.8 });
  const handR = new THREE.Group();
  handR.add(hand());
  const armL = limb(0.42, 0.4, 0.095, shirt, skin, hand());
  const armR = limb(0.42, 0.4, 0.095, shirt, skin, handR);
  put(armL.upper, -0.4, 0.7, 0, 0, 0, -0.14);
  put(armR.upper, 0.4, 0.7, 0, 0, 0, 0.14);
  torso.add(armL.upper, armR.upper);

  const h = head(0.42, o.mood ?? "calm", variant);
  put(h.root, 0, 1.18, 0.02);
  torso.add(put(pill(0.1, 0.24, skin), 0, 0.84, 0), h.root);

  root.add(legL.upper, legR.upper, torso);
  return { root, torso, head: h.root, face: h.face, armL, armR, legL, legR, handR };
}

/* ------------------------------ four-legged ------------------------------ */

export type Animal = { root: THREE.Group; head: THREE.Group; tail: THREE.Group; legs: THREE.Group[] };

/** A simple four-legged friend facing +x. `kind` changes ears, muzzle and tail. */
export function fourLegs(kind: "dog" | "cat", coat: string, belly: string): Animal {
  const root = new THREE.Group();
  const bodyY = 0.74;
  root.add(put(pill(0.36, 1.25, coat), 0, bodyY, 0, 0, 0, Math.PI / 2));
  root.add(put(pill(0.25, 0.9, belly), 0.02, bodyY - 0.13, 0, 0, 0, Math.PI / 2));

  const legs = ([[0.4, 0.2], [0.4, -0.2], [-0.42, 0.2], [-0.42, -0.2]] as const).map(([x, z]) => {
    const leg = put(new THREE.Group(), x, bodyY - 0.12, z);
    leg.add(put(pill(0.105, 0.62, coat), 0, -0.28, 0));
    leg.add(put(ball(0.125, belly), 0.03, -0.6, 0, 0, 0, 0, [1.15, 0.6, 1]));
    root.add(leg);
    return leg;
  });

  const hd = put(new THREE.Group(), 0.78, bodyY + 0.36, 0);
  const R = kind === "cat" ? 0.36 : 0.38;
  hd.add(ball(R, coat));
  if (kind === "dog") {
    hd.add(put(ball(0.21, belly), 0.27, -0.09, 0, 0, 0, 0, [1.15, 0.8, 0.95]));
    hd.add(put(ball(0.07, C.ink, { rough: 0.3 }), 0.47, -0.03, 0));
    for (const side of [-1, 1]) hd.add(put(ball(0.19, C.furDark), -0.02, 0.1, side * 0.33, side * 0.5, 0, 0, [0.55, 1.25, 0.32]));
    hd.add(put(pill(0.035, 0.2, C.pink), 0.36, -0.24, 0.02, 0, 0, 0.2, [1, 1, 0.6]));
  } else {
    hd.add(put(ball(0.13, belly), 0.27, -0.1, 0, 0, 0, 0, [0.8, 0.7, 1.2]));
    hd.add(put(ball(0.04, C.pink, { rough: 0.4 }), 0.37, -0.06, 0));
    for (const side of [-1, 1]) {
      hd.add(put(cone(0.13, 0.26, coat), 0.02, 0.36, side * 0.2, side * 0.25, 0, 0));
      hd.add(put(cone(0.07, 0.15, C.pink), 0.06, 0.34, side * 0.2, side * 0.25, 0, 0));
      for (const lift of [-0.04, 0.03]) {
        hd.add(put(pill(0.008, 0.36, C.white), 0.3, -0.1 + lift, side * 0.27, Math.PI / 2 + side * lift * 3, 0, 0));
      }
    }
  }
  for (const side of [-1, 1]) {
    const eye = put(ball(0.055, C.ink, { rough: 0.25 }), R * 0.82, 0.08, side * 0.15, 0, 0, 0, [0.6, 1.2, 1]);
    eye.add(put(ball(0.018, C.white), 0.03, 0.02, 0.02));
    hd.add(eye);
  }
  root.add(hd);

  const tail = put(new THREE.Group(), -0.62, bodyY + 0.14, 0);
  if (kind === "dog") tail.add(put(pill(0.075, 0.5, coat), -0.1, 0.2, 0, 0, 0, 0.55));
  else tail.add(tube([[0, 0, 0], [-0.22, 0.12, 0], [-0.34, 0.42, 0], [-0.22, 0.72, 0.04], [-0.06, 0.84, 0.06]], 0.06, coat));
  root.add(tail);

  return { root, head: hd, tail, legs };
}
