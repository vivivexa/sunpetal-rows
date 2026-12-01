// The heads-up display: the season calendar across the top, the seed
// inventory on the left, the harvest basket and order board on the right,
// and the watering-can meter along the bottom. Everything the bounty asks
// a screenshot to show lives here, in type big enough to read at thumbnail
// size. The shop, title and festival overlays are drawn here too.

import { DAY_SECONDS, FIELD, FONT, PALETTE, SELL_BUTTON, SHOP_BUTTON, SHOP_PANEL, shopRowRect } from './config.js';
import { CROPS } from './crops.js';
import { SEASONS, dayInSeason, seasonOfDay, weatherIcon } from './seasons.js';
import { UPGRADES, basketValue, festivalGrade } from './market.js';
import { pestCount } from './pests.js';
import { canCapacity } from './gardener.js';

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = PALETTE.panel;
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 12);
  ctx.fill();
  ctx.stroke();
}

function text(ctx, value, x, y, size, color, align = 'left', weight = 'bold') {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.fillText(value, x, y);
}

function fruitDot(ctx, crop, x, y, r) {
  ctx.fillStyle = crop.fruit;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = crop.accent;
  ctx.beginPath();
  ctx.arc(x - r * 0.35, y - r * 0.35, r * 0.32, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = crop.leaf;
  ctx.beginPath();
  ctx.ellipse(x + r * 0.4, y - r * 0.9, r * 0.55, r * 0.25, -0.5, 0, Math.PI * 2);
  ctx.fill();
}

/** The season calendar: four season chips, seven day dots each. */
function drawCalendar(ctx, state) {
  const x0 = 392;
  const y = 14;
  const chipW = 118;
  text(ctx, 'SEASON CALENDAR', x0 + chipW * 2 + 9, y + 12, 13, PALETTE.muted, 'center');
  for (let s = 0; s < 4; s += 1) {
    const x = x0 + s * (chipW + 6);
    const active = s === state.season;
    ctx.fillStyle = active ? SEASONS[s].chip : 'rgba(255,255,255,0.13)';
    ctx.beginPath();
    ctx.roundRect(x, y + 18, chipW, 50, 9);
    ctx.fill();
    text(ctx, SEASONS[s].name.toUpperCase(), x + chipW / 2, y + 40, 16, active ? '#17351f' : PALETTE.muted, 'center');
    for (let d = 1; d <= 7; d += 1) {
      const dx = x + 16 + (d - 1) * 14.5;
      const dy = y + 56;
      const isToday = active && d === dayInSeason(state.day);
      const passed = s < state.season || (active && d < dayInSeason(state.day));
      ctx.fillStyle = isToday ? '#e83a30' : passed ? '#3f7d4e' : 'rgba(255,255,255,0.35)';
      ctx.beginPath();
      ctx.arc(dx, dy, isToday ? 6 : 4.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawTopBar(ctx, state) {
  panel(ctx, 8, 6, FIELD.width - 16, 88);
  text(ctx, 'SUNPETAL ROWS', 24, 40, 30, PALETTE.gold);
  text(ctx, 'Grow the Season', 24, 66, 16, PALETTE.muted);
  drawCalendar(ctx, state);
  const season = SEASONS[state.season];
  text(ctx, `Day ${state.day}/28 · ${season.name}`, 1256, 36, 19, PALETTE.text, 'right');
  text(ctx, `${weatherIcon(state.weather)} ${state.weather}`, 1256, 60, 16, PALETTE.muted, 'right');
  ctx.fillStyle = PALETTE.coin;
  ctx.beginPath();
  ctx.arc(1058, 76, 9, 0, Math.PI * 2);
  ctx.fill();
  text(ctx, `${state.coins}`, 1074, 83, 20, PALETTE.coin);
  text(ctx, `Harvested ${state.harvested}`, 1256, 84, 15, PALETTE.muted, 'right');
  const pests = pestCount(state);
  if (pests > 0) text(ctx, `⚠ ${pests} pest${pests > 1 ? 's' : ''}!`, 24, 86, 15, PALETTE.danger);
}

function drawSeedPanel(ctx, state) {
  panel(ctx, 12, 106, 220, 316);
  text(ctx, '🌱 SEED INVENTORY', 26, 134, 17, PALETTE.text);
  text(ctx, 'keys 1–5 to choose', 26, 154, 12, PALETTE.muted, 'left', 'normal');
  for (let i = 0; i < CROPS.length; i += 1) {
    const crop = CROPS[i];
    const y = 166 + i * 50;
    const selected = i === state.selectedCrop;
    ctx.fillStyle = selected ? 'rgba(255,217,77,0.22)' : PALETTE.panelSoft;
    ctx.beginPath();
    ctx.roundRect(22, y, 200, 44, 8);
    ctx.fill();
    if (selected) {
      ctx.strokeStyle = PALETTE.gold;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    fruitDot(ctx, crop, 44, y + 22, 11);
    text(ctx, `${i + 1} ${crop.name}`, 64, y + 20, 15, PALETTE.text);
    text(ctx, `seeds ×${state.seeds[i]}`, 64, y + 38, 13, PALETTE.muted);
    text(ctx, `sells ${state.prices[i]}c`, 212, y + 38, 13, PALETTE.coin, 'right');
  }
}

function drawBasketPanel(ctx, state) {
  panel(ctx, 1048, 106, 220, 340);
  text(ctx, '🧺 HARVEST BASKET', 1062, 134, 17, PALETTE.text);
  for (let i = 0; i < CROPS.length; i += 1) {
    const y = 150 + i * 34;
    fruitDot(ctx, CROPS[i], 1076, y + 6, 9);
    text(ctx, CROPS[i].name, 1094, y + 12, 15, PALETTE.text);
    text(ctx, `×${state.basket[i]}`, 1254, y + 12, 16, state.basket[i] > 0 ? PALETTE.gold : PALETTE.muted, 'right');
  }
  const value = basketValue(state);
  text(ctx, `Basket value: ${value}c`, 1062, 336, 15, PALETTE.muted);
  ctx.fillStyle = value > 0 ? '#3f9e4d' : 'rgba(255,255,255,0.14)';
  ctx.beginPath();
  ctx.roundRect(SELL_BUTTON.x, SELL_BUTTON.y, SELL_BUTTON.w, SELL_BUTTON.h, 9);
  ctx.fill();
  text(ctx, value > 0 ? `SELL ALL  +${value}c` : 'SELL ALL', SELL_BUTTON.x + SELL_BUTTON.w / 2, SELL_BUTTON.y + 27, 17, '#ffffff', 'center');
  // The village order board, pinned under the basket rows.
  ctx.fillStyle = 'rgba(255,243,214,0.14)';
  ctx.beginPath();
  ctx.roundRect(1062, 346, 192, 38, 8);
  ctx.fill();
  if (state.order) {
    const crop = CROPS[state.order.crop];
    const have = Math.min(state.basket[state.order.crop], state.order.qty);
    text(ctx, state.order.done ? '✓ Order filled!' : `📋 Order: ${state.order.qty} ${crop.name}`, 1158, 364, 14, state.order.done ? '#8fe388' : PALETTE.gold, 'center');
    if (!state.order.done) text(ctx, `${have}/${state.order.qty} in basket · bonus +${state.order.bonus}c`, 1158, 379, 11, PALETTE.muted, 'center');
  }
}

function drawBottomBar(ctx, state) {
  panel(ctx, 12, 650, 1024, 62);
  text(ctx, '💧 WATERING CAN', 26, 676, 15, PALETTE.text);
  const capacity = canCapacity(state);
  for (let i = 0; i < capacity; i += 1) {
    ctx.fillStyle = i < state.can ? PALETTE.water : 'rgba(255,255,255,0.16)';
    ctx.beginPath();
    ctx.roundRect(26 + i * 22, 686, 17, 14, 4);
    ctx.fill();
  }
  text(ctx, `${state.can}/${capacity}`, 26 + capacity * 22 + 8, 699, 15, PALETTE.water);
  const hints = 'WASD move · Click a bed to tend it · E tend · 1–5 seeds · F sell · B shop · P pause';
  text(ctx, hints, 520, 676, 15, PALETTE.muted, 'center', 'normal');
  // The day's sun crossing the sky.
  ctx.fillStyle = 'rgba(255,255,255,0.15)';
  ctx.beginPath();
  ctx.roundRect(380, 688, 420, 10, 5);
  ctx.fill();
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.roundRect(380, 688, 420 * Math.min(1, state.dayT / DAY_SECONDS), 10, 5);
  ctx.fill();
  text(ctx, `Day ${state.day} sun`, 810, 699, 12, PALETTE.muted);
  if (state.messageTimer > 0 && state.message) {
    ctx.fillStyle = 'rgba(16,34,22,0.92)';
    ctx.beginPath();
    ctx.roundRect(320, 606, 640, 34, 9);
    ctx.fill();
    text(ctx, state.message, 640, 628, 15, PALETTE.text, 'center');
  }
  ctx.fillStyle = '#b7791f';
  ctx.beginPath();
  ctx.roundRect(SHOP_BUTTON.x, SHOP_BUTTON.y, SHOP_BUTTON.w, SHOP_BUTTON.h, 9);
  ctx.fill();
  text(ctx, '🛒 SHOP (B)', SHOP_BUTTON.x + SHOP_BUTTON.w / 2, SHOP_BUTTON.y + 27, 17, '#ffffff', 'center');
}

export function drawHud(ctx, state) {
  drawTopBar(ctx, state);
  drawSeedPanel(ctx, state);
  drawBasketPanel(ctx, state);
  drawBottomBar(ctx, state);
}

function dim(ctx, alpha) {
  ctx.fillStyle = `rgba(10,24,14,${alpha})`;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
}

function drawTitle(ctx, state, best) {
  dim(ctx, 0.32);
  text(ctx, 'SUNPETAL ROWS', 640, 196, 64, PALETTE.gold, 'center');
  text(ctx, 'Grow the Season — plant · water · harvest · sell · upgrade', 640, 232, 21, '#ffffff', 'center');
  panel(ctx, 340, 262, 600, 252);
  const lines = [
    'Tend 18 beds through Spring, Summer, Autumn and Winter.',
    'Plant seeds (1–5), water with your can, shoo the aphids,',
    'pick ripe crops into your basket and sell at the market.',
    'Fill village orders, buy a sprinkler and a scarecrow,',
    'and finish the year at the Harvest Festival with a big score.',
    '',
    'WASD / arrows move · click a bed to tend it · E tend',
    'F sell basket · B shop · P pause · refill the can at the well',
  ];
  lines.forEach((line, i) => text(ctx, line, 640, 300 + i * 26, 17, i < 5 ? PALETTE.text : PALETTE.muted, 'center', i < 5 ? 'bold' : 'normal'));
  text(ctx, '▶  Click or press Enter to start gardening', 640, 556, 24, PALETTE.gold, 'center');
  if (best > 0) text(ctx, `Best festival score: ${best}`, 640, 590, 16, PALETTE.muted, 'center');
}

function drawShop(ctx, state) {
  dim(ctx, 0.45);
  panel(ctx, SHOP_PANEL.x, SHOP_PANEL.y, SHOP_PANEL.w, SHOP_PANEL.h);
  text(ctx, '🛒 MARKET SHOP', SHOP_PANEL.x + 24, SHOP_PANEL.y + 42, 26, PALETTE.gold);
  text(ctx, `Coins: ${state.coins}`, SHOP_PANEL.x + SHOP_PANEL.w - 24, SHOP_PANEL.y + 42, 20, PALETTE.coin, 'right');
  text(ctx, 'Click a row to buy · B or Esc to close', SHOP_PANEL.x + 24, SHOP_PANEL.y + 68, 14, PALETTE.muted, 'left', 'normal');
  for (let i = 0; i < CROPS.length; i += 1) {
    const rect = shopRowRect(i);
    const crop = CROPS[i];
    ctx.fillStyle = state.coins >= crop.seedPrice ? PALETTE.panelSoft : 'rgba(255,255,255,0.05)';
    ctx.beginPath();
    ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 7);
    ctx.fill();
    fruitDot(ctx, crop, rect.x + 20, rect.y + 17, 9);
    text(ctx, `${crop.name} seeds ×3`, rect.x + 40, rect.y + 22, 16, PALETTE.text);
    text(ctx, `you have ${state.seeds[i]} · sells ${state.prices[i]}c`, rect.x + 260, rect.y + 22, 13, PALETTE.muted);
    text(ctx, `${crop.seedPrice}c`, rect.x + rect.w - 14, rect.y + 22, 16, PALETTE.coin, 'right');
  }
  for (let i = 0; i < UPGRADES.length; i += 1) {
    const rect = shopRowRect(CROPS.length + i);
    const upgrade = UPGRADES[i];
    const owned = state.upgrades[upgrade.id];
    ctx.fillStyle = owned ? 'rgba(143,227,136,0.16)' : state.coins >= upgrade.cost ? PALETTE.panelSoft : 'rgba(255,255,255,0.05)';
    ctx.beginPath();
    ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 7);
    ctx.fill();
    text(ctx, upgrade.name, rect.x + 16, rect.y + 22, 16, owned ? '#8fe388' : PALETTE.text);
    text(ctx, upgrade.blurb, rect.x + 260, rect.y + 22, 13, PALETTE.muted);
    text(ctx, owned ? 'OWNED ✓' : `${upgrade.cost}c`, rect.x + rect.w - 14, rect.y + 22, 16, owned ? '#8fe388' : PALETTE.coin, 'right');
  }
}

function drawFestival(ctx, state, best) {
  dim(ctx, 0.5);
  panel(ctx, 330, 120, 620, 470);
  text(ctx, '🎪 HARVEST FESTIVAL', 640, 178, 38, PALETTE.gold, 'center');
  text(ctx, 'The year is gathered in. Here is your season:', 640, 210, 16, PALETTE.muted, 'center', 'normal');
  const rows = [
    ['Crops harvested', `${state.harvested}`],
    ['Coins earned at market', `${state.coinsEarned}c`],
    ['Village orders filled', `${state.ordersDone}`],
    ['Aphids shooed', `${state.pestsShooed}`],
    ['Coins in purse', `${state.coins}c`],
    ['Basket still to sell', `${basketValue(state)}c`],
  ];
  rows.forEach(([label, value], i) => {
    text(ctx, label, 400, 256 + i * 36, 18, PALETTE.text);
    text(ctx, value, 880, 256 + i * 36, 18, PALETTE.gold, 'right');
  });
  text(ctx, `FINAL SCORE  ${state.festivalScore}`, 640, 492, 34, '#ffffff', 'center');
  text(ctx, `Grade ${festivalGrade(state.festivalScore)}`, 640, 530, 24, PALETTE.gold, 'center');
  text(ctx, best > 0 ? `Best score: ${Math.max(best, state.festivalScore)} · Enter to garden again` : 'Enter to garden again', 640, 566, 16, PALETTE.muted, 'center');
}

export function drawOverlays(ctx, state, screen, best) {
  if (screen === 'title') drawTitle(ctx, state, best);
  else if (screen === 'shop') drawShop(ctx, state);
  else if (screen === 'paused') {
    dim(ctx, 0.45);
    text(ctx, '⏸ PAUSED', 640, 340, 44, '#ffffff', 'center');
    text(ctx, 'P or Enter to keep gardening', 640, 382, 18, PALETTE.muted, 'center');
  } else if (screen === 'festival') drawFestival(ctx, state, best);
}
