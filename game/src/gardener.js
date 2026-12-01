// The gardener: walks the grass paths with a watering can in hand, hurries
// to clicked beds, and refills the can at the well. Movement is free in
// four directions; a click sets a destination plus the job to do on arrival.

import { GARDENER, WALK, WELL, bedRect } from './config.js';

/** A fresh gardener standing by the well, can full, facing the beds. */
export function createGardener() {
  return {
    x: WELL.x + 64,
    y: WELL.y - 6,
    facing: 1,
    walkPhase: 0,
    watering: 0,
    target: null,
  };
}

/** Walking speed, quicker in garden boots. */
export function gardenerSpeed(state) {
  return state.upgrades.boots ? GARDENER.bootsSpeed : GARDENER.speed;
}

/** The can's capacity, doubled by the big can upgrade. */
export function canCapacity(state) {
  return state.upgrades.bigcan ? GARDENER.bigCanCapacity : GARDENER.canCapacity;
}

/** Send the gardener to a point, optionally to work a bed on arrival. */
export function sendGardener(state, x, y, bedIndex) {
  state.gardener.target = { x, y, bed: bedIndex };
}

/** Send the gardener to stand beside a bed and work it. */
export function sendToBed(state, bedIndex) {
  const rect = bedRect(bedIndex);
  sendGardener(state, rect.cx, rect.y + rect.h + 26, bedIndex);
}

/** The bed nearest the gardener within reach, or -1. */
export function nearestBed(state) {
  const g = state.gardener;
  let best = -1;
  let bestDist = GARDENER.reach;
  for (let i = 0; i < state.beds.length; i += 1) {
    const rect = bedRect(i);
    const dist = Math.hypot(rect.cx - g.x, rect.cy - g.y);
    if (dist < bestDist) {
      bestDist = dist;
      best = i;
    }
  }
  return best;
}

/** True when the gardener stands close enough to the well to refill. */
export function atWell(state) {
  const g = state.gardener;
  return Math.hypot(g.x - WELL.x, g.y - WELL.y) < WELL.r + 34;
}

/**
 * Advance the gardener one step. Keyboard movement (dx, dy in -1..1) wins
 * over a click destination. Returns the bed index arrived at, or -1.
 */
export function stepGardener(state, dt, dx, dy) {
  const g = state.gardener;
  const speed = gardenerSpeed(state);
  let arrivedBed = -1;
  let moving = false;
  if (dx !== 0 || dy !== 0) {
    g.target = null;
    const len = Math.hypot(dx, dy) || 1;
    g.x += (dx / len) * speed * dt;
    g.y += (dy / len) * speed * dt;
    if (dx !== 0) g.facing = dx > 0 ? 1 : -1;
    moving = true;
  } else if (g.target) {
    const tx = g.target.x - g.x;
    const ty = g.target.y - g.y;
    const dist = Math.hypot(tx, ty);
    if (dist < 8) {
      arrivedBed = g.target.bed;
      g.target = null;
    } else {
      g.x += (tx / dist) * speed * dt;
      g.y += (ty / dist) * speed * dt;
      if (Math.abs(tx) > 4) g.facing = tx > 0 ? 1 : -1;
      moving = true;
    }
  }
  g.x = Math.min(WALK.x + WALK.w, Math.max(WALK.x, g.x));
  g.y = Math.min(WALK.y + WALK.h, Math.max(WALK.y, g.y));
  g.walkPhase += moving ? dt * 11 : 0;
  if (g.watering > 0) g.watering = Math.max(0, g.watering - dt);
  if (atWell(state) && state.can < canCapacity(state)) {
    state.can = canCapacity(state);
    if (!state.wellHintShown) state.wellHintShown = true;
  }
  return arrivedBed;
}
