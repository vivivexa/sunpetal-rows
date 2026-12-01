// The garden world: eighteen beds, a gardener with a watering can, crops
// that grow when their soil is wet, pests, weather, a market order and a
// year of 28 days that ends at the Harvest Festival. The loop the player
// feels is plant, water, tend, harvest, sell, upgrade — then do it better
// next season, when prices and growth have changed their minds.

import { BED_COUNT, DAY_SECONDS, ECONOMY, GARDENER, SPRINKLER_SECONDS, YEAR_DAYS, bedRect } from './config.js';
import { CROPS, STAGE_RIPE, emptyBed, seasonGrowthFactor, stageOf } from './crops.js';
import { SEASONS, seasonOfDay, weatherDryFactor, weatherForDay } from './seasons.js';
import { basketValue, makeOrder, todaysPrices } from './market.js';
import { nextPestGap, shooPest, spawnPest, stepPests } from './pests.js';
import { canCapacity, createGardener, nearestBed, stepGardener } from './gardener.js';

export const EVENT_NONE = 0;
export const EVENT_PLANTED = 1;
export const EVENT_WATERED = 2;
export const EVENT_HARVESTED = 4;
export const EVENT_SHOOED = 8;
export const EVENT_DAY = 16;
export const EVENT_FESTIVAL = 32;
export const EVENT_REFUSED = 64;

const FLOATER_SECONDS = 1.5;

export function createWorld(random, seed) {
  const state = {
    seed,
    time: 0,
    day: 1,
    dayT: 0,
    season: 0,
    weather: weatherForDay(seed, 1),
    beds: [],
    gardener: createGardener(),
    selectedCrop: 0,
    seeds: CROPS.map(() => ECONOMY.startSeeds),
    basket: CROPS.map(() => 0),
    coins: ECONOMY.startCoins,
    coinsEarned: 0,
    can: GARDENER.canCapacity,
    prices: todaysPrices(seed, 1),
    order: null,
    ordersDone: 0,
    upgrades: { bigcan: false, boots: false, scarecrow: false, sprinkler: false, greenhouse: false },
    harvested: 0,
    pestsShooed: 0,
    pestTimer: 16,
    sprinklerTimer: SPRINKLER_SECONDS,
    floaters: [],
    droplets: [],
    lastSale: 0,
    saleTimer: 0,
    wellHintShown: false,
    festivalScore: 0,
    message: '',
    messageTimer: 0,
  };
  state.order = makeOrder(random, 1);

  function addFloater(x, y, text, color) {
    state.floaters.push({ x, y, text, color, t: FLOATER_SECONDS });
    if (state.floaters.length > 14) state.floaters.shift();
  }

  function say(text) {
    state.message = text;
    state.messageTimer = 3.2;
  }

  function reset() {
    state.time = 0;
    state.day = 1;
    state.dayT = 0;
    state.season = 0;
    state.weather = weatherForDay(seed, 1);
    state.beds = Array.from({ length: BED_COUNT }, () => emptyBed());
    state.gardener = createGardener();
    state.selectedCrop = 0;
    state.seeds = CROPS.map(() => ECONOMY.startSeeds);
    state.basket = CROPS.map(() => 0);
    state.coins = ECONOMY.startCoins;
    state.coinsEarned = 0;
    state.can = GARDENER.canCapacity;
    state.prices = todaysPrices(seed, 1);
    state.order = makeOrder(random, 1);
    state.ordersDone = 0;
    state.upgrades = { bigcan: false, boots: false, scarecrow: false, sprinkler: false, greenhouse: false };
    state.harvested = 0;
    state.pestsShooed = 0;
    state.pestTimer = nextPestGap(random, false);
    state.sprinklerTimer = SPRINKLER_SECONDS;
    state.floaters = [];
    state.droplets = [];
    state.lastSale = 0;
    state.saleTimer = 0;
    state.festivalScore = 0;
    state.message = '';
    state.messageTimer = 0;
    // A welcoming start: two beds already sprouting so day one teaches itself.
    state.beds[7] = { crop: 0, growth: 0.2, moisture: 0.7, pest: false, sparkle: 0 };
    state.beds[8] = { crop: 1, growth: 0.45, moisture: 0.6, pest: false, sparkle: 0 };
  }

  /** Plant the selected crop in an empty bed; one seed, one promise. */
  function plantBed(index) {
    const bed = state.beds[index];
    if (bed.crop >= 0) return EVENT_REFUSED;
    if (state.seeds[state.selectedCrop] <= 0) {
      say(`No ${CROPS[state.selectedCrop].name} seeds — buy a pack in the shop (B).`);
      return EVENT_REFUSED;
    }
    state.seeds[state.selectedCrop] -= 1;
    bed.crop = state.selectedCrop;
    bed.growth = 0.02;
    bed.pest = false;
    const rect = bedRect(index);
    addFloater(rect.cx, rect.y + 10, CROPS[bed.crop].name, '#d9ffb0');
    return EVENT_PLANTED;
  }

  /** Pour one can of water on a bed: soil darkens, growth can proceed. */
  function waterBed(index) {
    const bed = state.beds[index];
    if (state.can <= 0) {
      say('The can is empty — refill it at the well.');
      return EVENT_REFUSED;
    }
    state.can -= 1;
    bed.moisture = 1;
    state.gardener.watering = 0.9;
    const rect = bedRect(index);
    for (let i = 0; i < 16; i += 1) {
      state.droplets.push({
        x: state.gardener.x + state.gardener.facing * 26 + random.range(-4, 4),
        y: state.gardener.y - 18,
        vx: state.gardener.facing * random.range(40, 110),
        vy: random.range(-30, 30),
        t: random.range(0.35, 0.7),
        tx: rect.cx + random.range(-40, 40),
        ty: rect.cy + random.range(-24, 24),
      });
    }
    return EVENT_WATERED;
  }

  /** Pick a ripe crop into the basket; sometimes it gifts a seed back. */
  function harvestBed(index) {
    const bed = state.beds[index];
    if (bed.crop < 0 || stageOf(bed.growth) !== STAGE_RIPE) return EVENT_REFUSED;
    const cropIndex = bed.crop;
    state.basket[cropIndex] += 1;
    state.harvested += 1;
    bed.crop = -1;
    bed.growth = 0;
    bed.pest = false;
    bed.sparkle = 0.8;
    const rect = bedRect(index);
    addFloater(rect.cx, rect.y + 6, `+1 ${CROPS[cropIndex].name}`, '#ffe66d');
    if (random.chance(0.3)) {
      state.seeds[cropIndex] += 1;
      addFloater(rect.cx, rect.y - 16, '+1 seed', '#b7ff9e');
    }
    return EVENT_HARVESTED;
  }

  /**
   * The one-button context action on a bed: shoo a pest, pick a ripe crop,
   * water a thirsty planting, or sow the selected seed in empty soil.
   */
  function interactBed(index) {
    const bed = state.beds[index];
    if (!bed) return EVENT_REFUSED;
    if (bed.pest) {
      shooPest(state, index);
      const rect = bedRect(index);
      addFloater(rect.cx, rect.y + 8, 'Shooed!', '#ffb3ab');
      return EVENT_SHOOED;
    }
    if (bed.crop >= 0 && stageOf(bed.growth) === STAGE_RIPE) return harvestBed(index);
    if (bed.crop >= 0) {
      if (bed.moisture < 0.85) return waterBed(index);
      say(`${CROPS[bed.crop].name} is happily wet — let it grow.`);
      return EVENT_REFUSED;
    }
    return plantBed(index);
  }

  /** Interact with whatever bed the gardener stands beside. */
  function interactNearest() {
    const index = nearestBed(state);
    if (index < 0) {
      say('Stand beside a bed, then press E.');
      return EVENT_REFUSED;
    }
    return interactBed(index);
  }

  function advanceDay() {
    state.day += 1;
    state.dayT = 0;
    if (state.day > YEAR_DAYS) {
      state.festivalScore = state.coins + basketValue(state) + state.harvested * 10 + state.ordersDone * 25;
      return EVENT_FESTIVAL;
    }
    state.season = seasonOfDay(state.day);
    state.weather = weatherForDay(seed, state.day);
    state.prices = todaysPrices(seed, state.day);
    state.order = makeOrder(random, state.day);
    for (const bed of state.beds) bed.moisture = Math.max(0.1, bed.moisture - 0.18);
    state.can = canCapacity(state);
    say(`Day ${state.day} — ${SEASONS[state.season].name}, ${state.weather.toLowerCase()} skies. New order on the board.`);
    return EVENT_DAY;
  }

  function stepBeds(dt) {
    const dry = SEASONS[state.season].dryRate * weatherDryFactor(state.weather);
    for (const bed of state.beds) {
      if (state.weather === 'Rain') bed.moisture = Math.min(1, bed.moisture + dt * 0.05);
      else bed.moisture = Math.max(0, bed.moisture - dt * dry);
      if (bed.crop >= 0 && bed.moisture > 0.22 && !bed.pest) {
        const crop = CROPS[bed.crop];
        const rate = seasonGrowthFactor(crop, state.season, state.upgrades.greenhouse) / crop.growSeconds;
        bed.growth = Math.min(1, bed.growth + dt * rate);
      }
      if (bed.sparkle > 0) bed.sparkle = Math.max(0, bed.sparkle - dt);
    }
    if (state.upgrades.sprinkler) {
      state.sprinklerTimer -= dt;
      if (state.sprinklerTimer <= 0) {
        state.sprinklerTimer = SPRINKLER_SECONDS;
        let driest = -1;
        let driestMoisture = 0.55;
        for (let i = 0; i < state.beds.length; i += 1) {
          if (state.beds[i].crop >= 0 && state.beds[i].moisture < driestMoisture) {
            driestMoisture = state.beds[i].moisture;
            driest = i;
          }
        }
        if (driest >= 0) state.beds[driest].moisture = 1;
      }
    }
  }

  function stepFx(dt) {
    for (let i = state.floaters.length - 1; i >= 0; i -= 1) {
      state.floaters[i].t -= dt;
      state.floaters[i].y -= dt * 26;
      if (state.floaters[i].t <= 0) state.floaters.splice(i, 1);
    }
    for (let i = state.droplets.length - 1; i >= 0; i -= 1) {
      const d = state.droplets[i];
      d.t -= dt;
      d.x += (d.tx - d.x) * Math.min(1, dt * 7);
      d.y += (d.ty - d.y) * Math.min(1, dt * 7) + dt * 60;
      if (d.t <= 0) state.droplets.splice(i, 1);
    }
    if (state.saleTimer > 0) state.saleTimer = Math.max(0, state.saleTimer - dt);
    if (state.messageTimer > 0) state.messageTimer = Math.max(0, state.messageTimer - dt);
  }

  /**
   * Advance the world one fixed step. `input` carries the gardener's move
   * direction and any queued actions; returns an EVENT bitmask.
   */
  function step(dt, input) {
    let events = EVENT_NONE;
    state.time += dt;
    const arrived = stepGardener(state, dt, input.dx, input.dy);
    if (arrived >= 0) events |= interactBed(arrived);
    if (input.interact) events |= interactNearest();
    if (input.selectCrop >= 0) state.selectedCrop = input.selectCrop;
    state.dayT += dt;
    if (state.dayT >= DAY_SECONDS) events |= advanceDay();
    stepBeds(dt);
    stepPests(state, dt);
    state.pestTimer -= dt;
    if (state.pestTimer <= 0) {
      const hit = spawnPest(state, random);
      if (hit >= 0) say('Aphids! Click the flagged bed to shoo them.');
      else state.pestTimer = nextPestGap(random, state.upgrades.scarecrow);
    }
    stepFx(dt);
    return events;
  }

  /** Title-screen life: beds sway and water sparkles, nobody scores. */
  function stepAmbient(dt) {
    state.time += dt;
    stepFx(dt);
  }

  reset();
  return { state, reset, step, stepAmbient, interactBed, addFloater, say };
}
