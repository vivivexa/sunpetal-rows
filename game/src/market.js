// The market stall: daily prices that drift with the season, the village
// order board, selling the basket, and the five upgrades that turn a
// hand-watered patch into a little farm. Coins only ever move through here.

import { ECONOMY } from './config.js';
import { CROPS, seasonPriceFactor } from './crops.js';
import { seasonOfDay } from './seasons.js';
import { hashOf } from './random.js';

export const UPGRADES = [
  { id: 'bigcan', name: 'Big Watering Can', cost: 30, blurb: 'Carries 12 waterings' },
  { id: 'boots', name: 'Garden Boots', cost: 25, blurb: 'Walk 35% faster' },
  { id: 'scarecrow', name: 'Scarecrow', cost: 45, blurb: 'Pests visit 70% less' },
  { id: 'sprinkler', name: 'Sprinkler', cost: 60, blurb: 'Waters driest bed / 5s' },
  { id: 'greenhouse', name: 'Greenhouse Glass', cost: 80, blurb: 'Winter grows normally' },
];

/** Today's price for a crop: base, season love, and a stable daily wobble. */
export function priceFor(seed, day, cropIndex) {
  const crop = CROPS[cropIndex];
  const wobble = 0.85 + hashOf(seed, day, cropIndex * 13 + 5) * 0.4;
  return Math.max(2, Math.round(crop.basePrice * seasonPriceFactor(crop, seasonOfDay(day)) * wobble));
}

/** Every crop's price today, in crop order. */
export function todaysPrices(seed, day) {
  return CROPS.map((_, i) => priceFor(seed, day, i));
}

/** A village order: a crop, a quantity, and the bonus for filling it. */
export function makeOrder(random, day) {
  const crop = random.int(0, CROPS.length - 1);
  const qty = random.int(2, 4);
  return { crop, qty, bonus: ECONOMY.orderBonus, day, done: false };
}

/** What the whole basket would fetch right now, order bonus included. */
export function basketValue(state) {
  let total = 0;
  for (let i = 0; i < CROPS.length; i += 1) total += state.basket[i] * state.prices[i];
  if (state.order && !state.order.done && state.basket[state.order.crop] >= state.order.qty) {
    total += state.order.bonus;
  }
  return total;
}

/**
 * Sell everything in the basket. Returns the coins earned (0 when empty),
 * fills the order if the basket covers it, and records the sale for the
 * coin-sparkle animation at the stall.
 */
export function sellBasket(state) {
  const earned = basketValue(state);
  if (earned <= 0) return 0;
  const filledOrder = state.order && !state.order.done && state.basket[state.order.crop] >= state.order.qty;
  state.coins += earned;
  state.coinsEarned += earned;
  state.lastSale = earned;
  state.saleTimer = 1.6;
  for (let i = 0; i < state.basket.length; i += 1) state.basket[i] = 0;
  if (filledOrder) {
    state.order.done = true;
    state.ordersDone += 1;
  }
  return earned;
}

/** Buy a pack of seeds for a crop; returns true when the coins were there. */
export function buySeeds(state, cropIndex) {
  const price = CROPS[cropIndex].seedPrice;
  if (state.coins < price) return false;
  state.coins -= price;
  state.seeds[cropIndex] += ECONOMY.seedPack;
  return true;
}

/** Buy an upgrade once; returns true when bought (false: owned or too dear). */
export function buyUpgrade(state, upgradeIndex) {
  const upgrade = UPGRADES[upgradeIndex];
  if (state.upgrades[upgrade.id] || state.coins < upgrade.cost) return false;
  state.coins -= upgrade.cost;
  state.upgrades[upgrade.id] = true;
  if (upgrade.id === 'bigcan') state.can = Math.max(state.can, 12);
  return true;
}

/** The festival grade for a final score. */
export function festivalGrade(score) {
  if (score >= 3800) return 'S';
  if (score >= 2600) return 'A';
  if (score >= 1500) return 'B';
  if (score >= 700) return 'C';
  return 'D';
}
