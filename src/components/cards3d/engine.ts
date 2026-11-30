/**
 * The card stage: lights, camera, and one shared WebGL renderer.
 *
 * A browser allows only a handful of WebGL canvases, and a lesson can show a
 * dozen cards — so there is exactly one hidden WebGL canvas. Each card on the
 * page is an ordinary 2D canvas; the stage renders a card's scene and stamps
 * the result onto it. Still cards are stamped once. Moving cards are stamped
 * every frame while they are on screen.
 *
 * Everything here loads Three.js, so it is only ever imported lazily
 * (see Card3D.tsx): pages without a 3D card never pay for it.
 */

import * as THREE from "three";
import type { Card3DId } from "./ids";
import { SCENES, type Built } from "./scenes";

type Stage = { scene: THREE.Scene; camera: THREE.PerspectiveCamera; built: Built; pose: number };

/** Where every card is seen from: front-right, a little above. */
const VIEW = new THREE.Vector3(0.58, 0.44, 0.82).normalize();
const FOV = 28;
/** Working resolution for cards on the page; exports ask for their own. */
const LIVE_PX = 640;

const stages = new Map<Card3DId, Stage>();
let renderer: THREE.WebGLRenderer | null = null;
let broken = false;

function getRenderer(): THREE.WebGLRenderer | null {
  if (broken) return null;
  if (!renderer) {
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
      renderer.setPixelRatio(1);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.setClearColor(0x000000, 0);
      renderer.setSize(LIVE_PX, LIVE_PX, false);
    } catch {
      broken = true; // no WebGL here: callers fall back to the emoji
      return null;
    }
  }
  return renderer;
}

function stage(id: Card3DId): Stage {
  const ready = stages.get(id);
  if (ready) return ready;

  const built = SCENES[id]();
  const scene = new THREE.Scene();
  scene.add(built.root);
  built.root.traverse((part) => {
    if ((part as THREE.Mesh).isMesh) {
      part.castShadow = true;
      part.receiveShadow = true;
    }
  });

  // frame the whole loop, not just its first instant, so nothing leaves the card
  const bounds = new THREE.Box3();
  const period = built.period ?? 1;
  const samples = built.tick ? 10 : 1;
  for (let i = 0; i < samples; i++) {
    built.tick?.((i / samples) * period);
    built.root.updateMatrixWorld(true);
    bounds.expandByObject(built.root);
  }
  const ball = bounds.getBoundingSphere(new THREE.Sphere());
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 80);
  const distance = (ball.radius / Math.sin(THREE.MathUtils.degToRad(FOV / 2))) * 1.03;
  const view = built.view ? new THREE.Vector3(...built.view).normalize() : VIEW;
  camera.position.copy(ball.center).addScaledVector(view, distance);
  camera.lookAt(ball.center);

  scene.add(new THREE.HemisphereLight(0xffffff, 0xe9dfca, 1.55));
  const key = new THREE.DirectionalLight(0xffffff, 2.1);
  key.position.copy(ball.center).add(new THREE.Vector3(-2.4, 5.2, 3.6));
  key.target.position.copy(ball.center);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.radius = 6;
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.03;
  const reach = Math.max(2.2, ball.radius * 1.6);
  Object.assign(key.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 0.5, far: 20 });
  const fill = new THREE.DirectionalLight(0xfff0d8, 0.55);
  fill.position.set(3.5, 1.8, 2.2);
  scene.add(key, key.target, fill);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: 0.22 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  // a still card holds a moment from the middle of its action, not the first frame
  const made: Stage = { scene, camera, built, pose: built.tick ? period * 0.3 : 0 };
  stages.set(id, made);
  return made;
}

/** The warm paper every card sits on. */
function backdrop(ctx: CanvasRenderingContext2D, px: number) {
  const glow = ctx.createRadialGradient(px * 0.5, px * 0.42, px * 0.1, px * 0.5, px * 0.5, px * 0.75);
  glow.addColorStop(0, "#fffaf0");
  glow.addColorStop(1, "#f1e6cf");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, px, px);
}

function stamp(id: Card3DId, ctx: CanvasRenderingContext2D, px: number, t: number, renderPx = LIVE_PX): boolean {
  const gl = getRenderer();
  if (!gl) return false;
  const s = stage(id);
  s.built.tick?.(t);
  if (gl.domElement.width !== renderPx) gl.setSize(renderPx, renderPx, false);
  gl.render(s.scene, s.camera);
  backdrop(ctx, px);
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(gl.domElement, 0, 0, px, px);
  return true;
}

/* ------------------------------ cards on a page ---------------------------- */

type Target = { id: Card3DId; canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D; moving: boolean; visible: boolean };

const targets = new Set<Target>();
let frame = 0;
let lastStamp = 0;

const prefersStill = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Match the canvas's backing store to its size on screen. */
function fit(target: Target): number {
  const css = target.canvas.clientWidth || 160;
  const px = Math.min(LIVE_PX, Math.max(96, Math.round(css * Math.min(2, window.devicePixelRatio || 1))));
  if (target.canvas.width !== px) {
    target.canvas.width = px;
    target.canvas.height = px;
  }
  return px;
}

const anyMoving = () => {
  for (const t of targets) if (t.moving && t.visible) return true;
  return false;
};

function loop(now: number) {
  frame = 0;
  if (now - lastStamp >= 32) {
    lastStamp = now;
    for (const t of targets) if (t.moving && t.visible) stamp(t.id, t.ctx, fit(t), now / 1000);
  }
  if (anyMoving()) frame = requestAnimationFrame(loop);
}

function wake() {
  if (!frame && anyMoving()) frame = requestAnimationFrame(loop);
}

/**
 * Show a card on a canvas. Returns a function that lets go of it, or null when
 * this browser cannot draw it (the caller keeps its emoji).
 */
export function mount(id: Card3DId, canvas: HTMLCanvasElement): (() => void) | null {
  const ctx = canvas.getContext("2d");
  if (!ctx || !getRenderer()) return null;
  let s: Stage;
  try {
    s = stage(id);
  } catch {
    return null;
  }
  const target: Target = { id, canvas, ctx, moving: Boolean(s.built.tick) && !prefersStill(), visible: true };
  if (!stamp(id, ctx, fit(target), s.pose)) return null;
  targets.add(target);

  const seen = new IntersectionObserver(([entry]) => {
    target.visible = entry.isIntersecting;
    wake();
  });
  seen.observe(canvas);
  const onResize = () => {
    if (!target.moving) stamp(id, ctx, fit(target), s.pose);
  };
  window.addEventListener("resize", onResize);
  wake();

  return () => {
    targets.delete(target);
    seen.disconnect();
    window.removeEventListener("resize", onResize);
  };
}

/** Does this card move? (For labels in the lab.) */
export const moves = (id: Card3DId): boolean => Boolean(stage(id).built.tick);

/** A still of the card at any size — 4096 gives a 4K image. */
export async function toPng(id: Card3DId, px = 4096): Promise<Blob | null> {
  const canvas = document.createElement("canvas");
  canvas.width = px;
  canvas.height = px;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const gl = getRenderer();
  const max = gl ? Math.min(px, gl.capabilities.maxTextureSize, 4096) : px;
  const ok = stamp(id, ctx, px, stage(id).pose, max);
  gl?.setSize(LIVE_PX, LIVE_PX, false);
  if (!ok) return null;
  return new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
}
