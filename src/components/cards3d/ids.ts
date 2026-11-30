/**
 * Which picture cards have a code-drawn 3D scene.
 *
 * Kept apart from the scenes themselves so the rest of the app can ask
 * "is there one?" without loading Three.js. scenes.ts is typed against this
 * list, so the two cannot drift.
 */
export const CARD3D_IDS = [
  // food
  "apple",
  "banana",
  "egg",
  "cheese",
  "milk",
  "bread",
  "tomato",
  "fish",
  // home
  "cup",
  "chair",
  "table",
  // animals
  "dog",
  "cat",
  // feelings — these move
  "emo-happy",
  "emo-sad",
  "emo-angry",
  "emo-surprised",
  // actions — these move
  "run",
  "jump",
  "sleep",
  "drink",
] as const;

export type Card3DId = (typeof CARD3D_IDS)[number];

const known: ReadonlySet<string> = new Set(CARD3D_IDS);

export const hasCard3D = (itemId: string): itemId is Card3DId => known.has(itemId);

/** Off by default: the look is approved in the lab before it reaches learners. */
export const CARDS_3D_ON = process.env.NEXT_PUBLIC_CARDS_3D === "true";
