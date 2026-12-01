// Keyboard and mouse, translated into garden intentions: a move direction,
// one-shot actions (tend, sell, shop, pause, confirm), seed choices, and
// clicks in field coordinates. The world never sees a raw key code.

import { FIELD, SELL_BUTTON, SHOP_BUTTON, WELL, bedRect, shopRowRect } from './config.js';
import { CROP_COUNT } from './crops.js';
import { UPGRADES } from './market.js';

export const ACTION_TEND = 1;
export const ACTION_SELL = 2;
export const ACTION_SHOP = 4;
export const ACTION_PAUSE = 8;
export const ACTION_CONFIRM = 16;
export const ACTION_CYCLE = 32;

export function createInput(canvas) {
  const keys = new Set();
  let actions = 0;
  let selectCrop = -1;
  let click = null;

  const ACTION_KEYS = {
    KeyE: ACTION_TEND,
    Space: ACTION_TEND,
    KeyF: ACTION_SELL,
    KeyB: ACTION_SHOP,
    KeyP: ACTION_PAUSE,
    Escape: ACTION_PAUSE,
    Enter: ACTION_CONFIRM,
    KeyQ: ACTION_CYCLE,
  };

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    keys.add(event.code);
    if (ACTION_KEYS[event.code]) actions |= ACTION_KEYS[event.code];
    if (event.code.startsWith('Digit')) {
      const n = Number(event.code.slice(5)) - 1;
      if (n >= 0 && n < CROP_COUNT) selectCrop = n;
    }
    if (event.code === 'Space') event.preventDefault();
  });
  window.addEventListener('keyup', (event) => keys.delete(event.code));
  window.addEventListener('blur', () => keys.clear());

  canvas.addEventListener('pointerdown', (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * FIELD.width;
    const y = ((event.clientY - rect.top) / rect.height) * FIELD.height;
    click = { x, y };
    actions |= ACTION_CONFIRM;
  });

  function direction() {
    let dx = 0;
    let dy = 0;
    if (keys.has('KeyA') || keys.has('ArrowLeft')) dx -= 1;
    if (keys.has('KeyD') || keys.has('ArrowRight')) dx += 1;
    if (keys.has('KeyW') || keys.has('ArrowUp')) dy -= 1;
    if (keys.has('KeyS') || keys.has('ArrowDown')) dy += 1;
    return { dx, dy };
  }

  /** Consume the one-shot actions queued since the last frame. */
  function takeActions() {
    const taken = actions;
    actions = 0;
    return taken;
  }

  function takeSelectCrop() {
    const taken = selectCrop;
    selectCrop = -1;
    return taken;
  }

  function takeClick() {
    const taken = click;
    click = null;
    return taken;
  }

  return { direction, takeActions, takeSelectCrop, takeClick };
}

/** What a field-coordinate click means: a bed, the well, a button, a shop row. */
export function classifyClick(click, screen) {
  if (!click) return { kind: 'none' };
  const inside = (r) => click.x >= r.x && click.x <= r.x + r.w && click.y >= r.y && click.y <= r.y + r.h;
  if (screen === 'shop') {
    for (let i = 0; i < CROP_COUNT + UPGRADES.length; i += 1) {
      if (inside(shopRowRect(i))) return { kind: 'shop-row', index: i };
    }
    return { kind: 'shop-close' };
  }
  if (inside(SELL_BUTTON)) return { kind: 'sell' };
  if (inside(SHOP_BUTTON)) return { kind: 'shop' };
  if (Math.hypot(click.x - WELL.x, click.y - WELL.y) < WELL.r + 18) return { kind: 'well' };
  for (let i = 0; i < 18; i += 1) {
    if (inside(bedRect(i))) return { kind: 'bed', index: i };
  }
  return { kind: 'ground', x: click.x, y: click.y };
}
