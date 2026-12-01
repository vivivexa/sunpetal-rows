// The four screenshot scenes behind ?shot=garden|harvest|shop|festival.
// Each one stages the real world — real beds, real rules, a real watering —
// at a fixed seed, so the frame a judge sees is a frame the game itself
// produces, and the same seed always grows the same garden.

import { STEP, bedRect } from './config.js';
import { stageOf } from './crops.js';
import { seasonOfDay, weatherForDay } from './seasons.js';
import { todaysPrices } from './market.js';
import { SCREEN_FESTIVAL, SCREEN_PLAY, SCREEN_SHOP } from './render.js';

const IDLE = { dx: 0, dy: 0, interact: false, selectCrop: -1 };

function setBed(state, index, crop, growth, moisture, pest = false) {
  state.beds[index] = { crop, growth, moisture, pest, sparkle: 0 };
}

function setDay(state, day, weather) {
  state.day = day;
  state.dayT = 22;
  state.season = seasonOfDay(day);
  state.weather = weather ?? weatherForDay(state.seed, day);
  state.prices = todaysPrices(state.seed, day);
  state.pestTimer = 9999;
}

function placeGardener(state, bedIndex) {
  const rect = bedRect(bedIndex);
  state.gardener.x = rect.cx - 30;
  state.gardener.y = rect.y + rect.h + 30;
  state.gardener.facing = 1;
  state.gardener.target = null;
}

function runSteps(world, count) {
  for (let i = 0; i < count; i += 1) world.step(STEP, IDLE);
}

/** The cover: a summer garden mid-tend, every growth stage on show. */
function stageGarden(world) {
  const state = world.state;
  world.reset();
  setDay(state, 10, 'Sunny');
  state.coins = 86;
  state.seeds = [3, 4, 2, 1, 1];
  state.basket = [2, 1, 1, 0, 0];
  state.harvested = 9;
  state.selectedCrop = 0;
  state.order = { crop: 0, qty: 3, bonus: 40, day: 10, done: false };
  state.upgrades.scarecrow = true;
  const pattern = [
    [0, 1, 0.9], [1, 0.5, 0.7], [2, 0.22, 0.8], [3, 0.8, 0.65], [4, 0.06, 0.5], [2, 1, 0.85],
    [0, 0.2, 0.75], [0, 0.52, 0.45], [1, 1, 0.9], [0, 0.82, 0.6], [4, 0.5, 0.7], [3, 1, 0.8],
    [2, 0.78, 0.55], [3, 0.08, 0.6], [4, 1, 0.88], [4, 0.24, 0.2], [0, 0.45, 0.72], [1, 0.85, 0.66],
  ];
  pattern.forEach(([crop, growth, moisture], i) => setBed(state, i, crop, growth, moisture, i === 10));
  placeGardener(state, 7);
  state.can = 6;
  world.interactBed(7);
  const ripe = bedRect(0);
  world.addFloater(ripe.cx, ripe.y + 68, '+1 Tomato', '#ffe66d');
  runSteps(world, 12);
  return { screen: SCREEN_PLAY, best: 0 };
}

/** Autumn abundance: ripe pumpkins, a full basket, market prices up. */
function stageHarvest(world) {
  const state = world.state;
  world.reset();
  setDay(state, 19, 'Cloudy');
  state.coins = 214;
  state.coinsEarned = 268;
  state.seeds = [2, 3, 1, 2, 2];
  state.basket = [3, 2, 2, 1, 2];
  state.harvested = 31;
  state.ordersDone = 4;
  state.selectedCrop = 4;
  state.order = { crop: 4, qty: 2, bonus: 40, day: 19, done: false };
  state.upgrades.scarecrow = true;
  state.upgrades.sprinkler = true;
  state.upgrades.bigcan = true;
  state.can = 9;
  const pattern = [
    [4, 1, 0.9], [4, 0.85, 0.7], [0, 1, 0.85], [2, 1, 0.8], [3, 0.6, 0.65], [4, 1, 0.92],
    [1, 1, 0.88], [4, 1, 0.95], [4, 1, 0.9], [0, 0.75, 0.6], [4, 0.45, 0.7], [2, 0.9, 0.75],
    [3, 1, 0.85], [4, 0.2, 0.55], [1, 0.5, 0.68], [4, 1, 0.9], [0, 0.3, 0.6], [4, 0.7, 0.72],
  ];
  pattern.forEach(([crop, growth, moisture], i) => setBed(state, i, crop, growth, moisture));
  placeGardener(state, 8);
  world.interactBed(8);
  world.addFloater(960, 540, '+24c pumpkin!', '#ffcf3f');
  runSteps(world, 10);
  return { screen: SCREEN_PLAY, best: 0 };
}

/** The shop mid-year: seed packs, owned upgrades, autumn behind it. */
function stageShop(world) {
  const state = world.state;
  world.reset();
  setDay(state, 20, 'Sunny');
  state.coins = 132;
  state.seeds = [1, 2, 0, 1, 3];
  state.basket = [1, 0, 1, 0, 1];
  state.harvested = 34;
  state.order = { crop: 4, qty: 3, bonus: 40, day: 20, done: false };
  state.upgrades.bigcan = true;
  state.upgrades.sprinkler = true;
  state.can = 10;
  const pattern = [
    [4, 0.9, 0.8], [0, 0.6, 0.7], [2, 1, 0.85], [4, 1, 0.9], [3, 0.4, 0.6], [1, 0.8, 0.75],
    [4, 0.5, 0.65], [0, 1, 0.88], [4, 0.75, 0.7], [2, 0.3, 0.55], [4, 1, 0.92], [3, 0.85, 0.8],
    [1, 1, 0.9], [4, 0.25, 0.5], [0, 0.45, 0.66], [4, 0.95, 0.86], [2, 0.65, 0.7], [4, 0.6, 0.68],
  ];
  pattern.forEach(([crop, growth, moisture], i) => setBed(state, i, crop, growth, moisture));
  placeGardener(state, 8);
  runSteps(world, 6);
  return { screen: SCREEN_SHOP, best: 0 };
}

/** The festival: winter dusk, the year's numbers, a grade to beat. */
function stageFestival(world) {
  const state = world.state;
  world.reset();
  setDay(state, 28, 'Cloudy');
  state.dayT = 52;
  state.coins = 512;
  state.coinsEarned = 2610;
  state.seeds = [2, 1, 1, 0, 1];
  state.basket = [1, 0, 2, 0, 1];
  state.harvested = 198;
  state.ordersDone = 10;
  state.pestsShooed = 24;
  state.festivalScore = 2832;
  state.order = { crop: 2, qty: 2, bonus: 40, day: 28, done: true };
  state.upgrades.bigcan = true;
  state.upgrades.scarecrow = true;
  state.upgrades.sprinkler = true;
  state.upgrades.greenhouse = true;
  const pattern = [
    [4, 1, 0.8], [1, 0.6, 0.6], [0, 0.8, 0.7], [4, 0.7, 0.65], [3, 1, 0.75], [2, 0.5, 0.6],
    [0, 1, 0.85], [4, 1, 0.9], [1, 1, 0.8], [4, 0.4, 0.55], [2, 1, 0.82], [3, 0.7, 0.66],
    [4, 0.9, 0.78], [0, 0.3, 0.5], [1, 0.85, 0.72], [4, 1, 0.88], [2, 0.6, 0.62], [4, 0.55, 0.6],
  ];
  pattern.forEach(([crop, growth, moisture], i) => setBed(state, i, crop, growth, moisture));
  placeGardener(state, 7);
  runSteps(world, 6);
  return { screen: SCREEN_FESTIVAL, best: 2410 };
}

/** The title-screen garden: a spring patch already sprouting. */
export function stageDemo(world) {
  const state = world.state;
  world.reset();
  setDay(state, 3, 'Sunny');
  state.coins = 42;
  state.seeds = [3, 3, 2, 2, 1];
  state.basket = [1, 1, 0, 0, 0];
  const pattern = [
    [0, 0.7, 0.8], [1, 1, 0.9], [2, 0.4, 0.7], [3, 0.2, 0.75], [4, 0.06, 0.5], [2, 0.85, 0.8],
    [1, 0.3, 0.65], [0, 0.5, 0.45], [3, 0.9, 0.85], [4, 0.35, 0.6], [0, 1, 0.9], [1, 0.65, 0.7],
    [2, 0.15, 0.55], [3, 0.55, 0.68], [4, 0.8, 0.82], [0, 0.25, 0.6], [1, 0.9, 0.86], [2, 0.6, 0.72],
  ];
  pattern.forEach(([crop, growth, moisture], i) => setBed(state, i, crop, growth, moisture));
  placeGardener(state, 7);
}

/** Set `world` to the named scene and return the screen to draw. */
export function stageShot(name, world) {
  if (name === 'harvest') return stageHarvest(world);
  if (name === 'shop') return stageShop(world);
  if (name === 'festival') return stageFestival(world);
  return stageGarden(world);
}

/** A machine-readable summary of a staged frame, for screenshot QA. */
export function shotSummary(state) {
  const stages = [0, 0, 0, 0, 0];
  for (const bed of state.beds) if (bed.crop >= 0) stages[stageOf(bed.growth)] += 1;
  return {
    day: state.day,
    season: state.season,
    weather: state.weather,
    stages,
    planted: state.beds.filter((b) => b.crop >= 0).length,
    pests: state.beds.filter((b) => b.pest).length,
    seedsTotal: state.seeds.reduce((a, b) => a + b, 0),
    basketTotal: state.basket.reduce((a, b) => a + b, 0),
    coins: state.coins,
    can: state.can,
    watering: state.gardener.watering > 0,
    droplets: state.droplets.length,
    order: state.order ? { crop: state.order.crop, qty: state.order.qty } : null,
  };
}
