// A tiny seeded generator (mulberry32). Every weather roll, pest visit and
// price wobble comes from here, so a ?seed= screenshot is the same garden
// every time it is taken, while a fresh visit still feels alive.

export function createRandom(seed) {
  let state = (seed >>> 0) || 1;
  function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  return {
    next,
    /** A float in [min, max). */
    range(min, max) {
      return min + next() * (max - min);
    },
    /** An integer in [min, max], both ends included. */
    int(min, max) {
      return min + Math.floor(next() * (max - min + 1));
    },
    /** One element of a non-empty list. */
    pick(list) {
      return list[Math.floor(next() * list.length) % list.length];
    },
    /** True with probability p. */
    chance(p) {
      return next() < p;
    },
  };
}

/** A stable hash of small integers, for per-day prices that must not drift. */
export function hashOf(a, b, c) {
  let h = (a * 374761393 + b * 668265263 + c * 2147483647) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
