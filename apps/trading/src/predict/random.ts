/** Deterministic generator for values that must stay the same for a given seed across reloads. */
export function seededRandom(seed: string): () => number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h += 0x6d2b79f5;
    let t = h;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const POOL_SIZE = 4096;
let pool = new Float64Array(0);
let cursor = 0;

function refill() {
  pool = new Float64Array(POOL_SIZE);
  for (let i = 0; i < POOL_SIZE; i++) {
    pool[i] = Math.random();
  }
  cursor = 0;
}
refill();

/**
 * Random numbers for the simulated feed, drawn ahead of time so that other callers of
 * `Math.random` (router keys, the trading simulation) cannot shift the feed in a scripted run.
 */
export function feedRandom(): number {
  if (cursor >= pool.length) {
    refill();
  }
  return pool[cursor++];
}
