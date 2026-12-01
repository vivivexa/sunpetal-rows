// Aphid pests: small green trouble that settles on a growing crop, stalls
// its growth and drinks its moisture until the gardener shoos it off. A
// scarecrow makes the whole garden smell like work, so visits thin out.

import { PEST } from './config.js';
import { STAGE_RIPE, stageOf } from './crops.js';

/** Seconds until the next pest visit, longer under a scarecrow's gaze. */
export function nextPestGap(random, hasScarecrow) {
  const gap = random.range(PEST.minGap, PEST.maxGap);
  return hasScarecrow ? gap / PEST.scarecrowFactor : gap;
}

/** Beds a pest would enjoy: planted, growing, not yet ripe, not occupied. */
export function pestTargets(state) {
  const targets = [];
  for (let i = 0; i < state.beds.length; i += 1) {
    const bed = state.beds[i];
    if (bed.crop >= 0 && !bed.pest && stageOf(bed.growth) < STAGE_RIPE && bed.growth > 0.1) {
      targets.push(i);
    }
  }
  return targets;
}

/** Send one pest to a random worthy bed; returns its bed index or -1. */
export function spawnPest(state, random) {
  const targets = pestTargets(state);
  if (targets.length === 0) return -1;
  const index = random.pick(targets);
  state.beds[index].pest = true;
  state.pestTimer = nextPestGap(random, state.upgrades.scarecrow);
  return index;
}

/** Pests at work: growth stalls and the soil dries a little faster. */
export function stepPests(state, dt) {
  for (const bed of state.beds) {
    if (!bed.pest) continue;
    bed.moisture = Math.max(0, bed.moisture - dt * 0.01);
    bed.growth = Math.max(0.05, bed.growth - dt * 0.002);
  }
}

/** Shoo the pest off a bed; returns true when there was one to shoo. */
export function shooPest(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed || !bed.pest) return false;
  bed.pest = false;
  state.pestsShooed += 1;
  return true;
}

/** How many beds currently host a pest (the HUD warns when it is > 0). */
export function pestCount(state) {
  return state.beds.reduce((n, bed) => n + (bed.pest ? 1 : 0), 0);
}
