// Boot and the one loop: input is read every frame, the garden advances in
// fixed 1/60 s steps, and the renderer paints what is there. The game moves
// between five screens — title, play, paused, shop and the festival — and
// every sound is a small synthesized cue for something the world just did.
//
// ?seed=N fixes the weather, pests and prices. ?shot=garden|harvest|shop|
// festival (with &seed=N) stages that scene instead of running the loop,
// paints it twice and sets window.__shotReady for a screenshot.

import { BEST_KEY, STEP, WELL } from './config.js';
import { CROP_COUNT } from './crops.js';
import { createRandom } from './random.js';
import {
  EVENT_DAY, EVENT_FESTIVAL, EVENT_HARVESTED, EVENT_PLANTED, EVENT_REFUSED,
  EVENT_SHOOED, EVENT_WATERED, createWorld,
} from './world.js';
import { buySeeds, buyUpgrade, sellBasket } from './market.js';
import { sendGardener, sendToBed } from './gardener.js';
import {
  ACTION_CONFIRM, ACTION_CYCLE, ACTION_PAUSE, ACTION_SELL, ACTION_SHOP, ACTION_TEND,
  classifyClick, createInput,
} from './input.js';
import { SCREEN_FESTIVAL, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_SHOP, SCREEN_TITLE, createRenderer } from './render.js';
import { shotSummary, stageDemo, stageShot } from './shots.js';
import { createAudio } from './audio.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed), seed);
const renderer = createRenderer(canvas);
const audio = createAudio();

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score lasts this visit only.
  }
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, scene.best);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else {
      window.__shotState = shotSummary(world.state);
      window.__shotReady = true;
    }
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  const state = world.state;
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();
  let demoTimer = 0;

  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    world.reset();
    accumulator = 0;
    screen = SCREEN_PLAY;
    audio.unlock();
    announce('Gardening. Day 1 of Spring. Plant a seed in an empty bed.');
  }

  function finishFestival() {
    screen = SCREEN_FESTIVAL;
    if (state.festivalScore > best) {
      best = state.festivalScore;
      saveBest(best);
    }
    audio.festival();
    announce(`Harvest Festival. Final score ${state.festivalScore}.`);
  }

  function doSell() {
    const earned = sellBasket(state);
    if (earned > 0) {
      audio.coin();
      announce(`Sold the basket for ${earned} coins.`);
    } else {
      audio.refused();
      world.say('The basket is empty — harvest something ripe first.');
    }
  }

  function handleClick(click) {
    const hit = classifyClick(click, screen);
    if (screen === SCREEN_SHOP) {
      if (hit.kind === 'shop-row') {
        const ok = hit.index < CROP_COUNT ? buySeeds(state, hit.index) : buyUpgrade(state, hit.index - CROP_COUNT);
        if (ok) audio.buy();
        else {
          audio.refused();
          world.say('Not enough coins for that yet.');
        }
      } else {
        screen = SCREEN_PLAY;
      }
      return;
    }
    if (screen !== SCREEN_PLAY) return;
    if (hit.kind === 'bed') sendToBed(state, hit.index);
    else if (hit.kind === 'well') sendGardener(state, WELL.x + 52, WELL.y, -1);
    else if (hit.kind === 'sell') doSell();
    else if (hit.kind === 'shop') screen = SCREEN_SHOP;
    else if (hit.kind === 'ground') sendGardener(state, hit.x, hit.y, -1);
  }

  function handleActions() {
    const actions = input.takeActions();
    const click = input.takeClick();
    if (actions & ACTION_CONFIRM && (screen === SCREEN_TITLE || screen === SCREEN_FESTIVAL)) {
      startGame();
      return;
    }
    if (click && screen !== SCREEN_TITLE && screen !== SCREEN_FESTIVAL) handleClick(click);
    if (screen === SCREEN_PLAY) {
      if (actions & ACTION_SHOP) screen = SCREEN_SHOP;
      else if (actions & ACTION_PAUSE) {
        screen = SCREEN_PAUSED;
        announce('Paused.');
      } else if (actions & ACTION_SELL) doSell();
      else if (actions & ACTION_CYCLE) state.selectedCrop = (state.selectedCrop + 1) % CROP_COUNT;
    } else if (screen === SCREEN_SHOP) {
      if (actions & (ACTION_SHOP | ACTION_PAUSE)) screen = SCREEN_PLAY;
    } else if (screen === SCREEN_PAUSED) {
      if (actions & (ACTION_PAUSE | ACTION_CONFIRM)) {
        screen = SCREEN_PLAY;
        announce('Gardening again.');
      }
    }
    if (actions & ACTION_TEND && screen === SCREEN_PLAY) pendingTend = true;
  }

  let pendingTend = false;

  function soundFor(events) {
    if (events & EVENT_FESTIVAL) return;
    if (events & EVENT_HARVESTED) audio.harvest();
    else if (events & EVENT_WATERED) audio.water();
    else if (events & EVENT_PLANTED) audio.plant();
    else if (events & EVENT_SHOOED) audio.shoo();
    else if (events & EVENT_DAY) audio.bell();
    else if (events & EVENT_REFUSED) audio.refused();
  }

  function step() {
    if (screen === SCREEN_TITLE) {
      world.stepAmbient(STEP);
      demoTimer += STEP;
      if (demoTimer > 2.6) {
        demoTimer = 0;
        state.beds[7].moisture = 0.4;
        state.can = Math.max(state.can, 3);
        world.interactBed(7);
      }
      return;
    }
    if (screen !== SCREEN_PLAY) return;
    const move = input.direction();
    const events = world.step(STEP, {
      dx: move.dx,
      dy: move.dy,
      interact: pendingTend,
      selectCrop: input.takeSelectCrop(),
    });
    pendingTend = false;
    soundFor(events);
    if (events & EVENT_FESTIVAL) finishFestival();
    else if (events & EVENT_DAY) announce(`Day ${state.day}. ${state.weather} skies.`);
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    while (accumulator >= STEP) {
      step();
      accumulator -= STEP;
      if (screen !== SCREEN_PLAY && screen !== SCREEN_TITLE) {
        accumulator = 0;
        break;
      }
    }
    renderer.draw(state, screen, best);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    }
  });

  stageDemo(world);
  announce('Sunpetal Rows. Press Enter or click to start gardening.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
