// Painting Sunpetal Rows: a season-tinted sky over grass, eighteen raised
// beds whose crops show their growth stage at a glance, the gardener with
// watering can in hand, the well, the market stall and the weather. Every
// shape is drawn from code — the game ships no image files at all.

import { BEDS, FIELD, PALETTE, STALL, WELL, bedRect, mixColor } from './config.js';
import { CROPS, STAGE_BUDDING, STAGE_LEAFY, STAGE_RIPE, STAGE_SPROUT, stageOf } from './crops.js';
import { SEASONS, WEATHER_RAIN } from './seasons.js';
import { drawHud, drawOverlays } from './hud.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_SHOP = 'shop';
export const SCREEN_FESTIVAL = 'festival';

function rounded(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawSky(ctx, state) {
  const season = SEASONS[state.season];
  const grad = ctx.createLinearGradient(0, 0, 0, 170);
  grad.addColorStop(0, season.skyTop);
  grad.addColorStop(1, season.skyLow);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, FIELD.width, 170);
  // The sun keeps office hours in every season.
  const sunX = 1140;
  const sunY = 128;
  ellipse(ctx, sunX, sunY, 30, 30, 'rgba(255,224,102,0.35)');
  ellipse(ctx, sunX, sunY, 21, 21, '#ffe066');
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = 0; i < 4; i += 1) {
    const cx = ((i * 340 + state.time * 6) % (FIELD.width + 160)) - 80;
    const cy = 112 + (i % 2) * 18;
    ellipse(ctx, cx, cy, 34, 12, 'rgba(255,255,255,0.85)');
    ellipse(ctx, cx + 24, cy + 3, 24, 10, 'rgba(255,255,255,0.85)');
  }
  ctx.fillStyle = season.grass;
  ctx.fillRect(0, 150, FIELD.width, FIELD.height - 150);
  ctx.fillStyle = PALETTE.grassDark;
  for (let i = 0; i < 26; i += 1) {
    const gx = 250 + ((i * 137) % 760);
    const gy = 560 + ((i * 53) % 96);
    ctx.fillRect(gx, gy, 14, 3);
  }
  // A picket fence and two trees frame the beds.
  ctx.fillStyle = '#f3ead2';
  for (let x = 244; x < 1040; x += 26) ctx.fillRect(x, 142, 7, 18);
  ctx.fillRect(244, 148, 796, 4);
  for (const tx of [258, 1018]) {
    ctx.fillStyle = '#7a4a26';
    ctx.fillRect(tx - 5, 108, 10, 42);
    ellipse(ctx, tx, 92, 34, 30, state.season === 2 ? '#e08a3c' : state.season === 3 ? '#cfe4d8' : '#4e9b47');
    ellipse(ctx, tx - 18, 104, 20, 18, state.season === 2 ? '#eda855' : '#5cab52');
  }
}

function drawLeaf(ctx, x, y, size, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(size * 0.5, 0, size * 0.55, size * 0.24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawFruit(ctx, crop, x, y, s, ripe) {
  const c = ripe ? crop.fruit : crop.fruitDark;
  if (crop.id === 'tomato') {
    ellipse(ctx, x, y, 11 * s, 10 * s, c);
    ellipse(ctx, x - 4 * s, y - 3 * s, 3.5 * s, 2.5 * s, crop.accent);
    drawLeaf(ctx, x, y - 9 * s, 8 * s, -0.4, crop.leaf);
  } else if (crop.id === 'carrot') {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.moveTo(x - 7 * s, y - 4 * s);
    ctx.lineTo(x + 7 * s, y - 4 * s);
    ctx.lineTo(x, y + 13 * s);
    ctx.closePath();
    ctx.fill();
    drawLeaf(ctx, x - 2 * s, y - 6 * s, 10 * s, -1.1, crop.leaf);
    drawLeaf(ctx, x + 2 * s, y - 6 * s, 10 * s, -1.9, crop.leaf);
  } else if (crop.id === 'sunflower') {
    ctx.fillStyle = ripe ? crop.fruit : '#a8c256';
    for (let p = 0; p < 8; p += 1) {
      const a = (p / 8) * Math.PI * 2;
      ellipse(ctx, x + Math.cos(a) * 10 * s, y + Math.sin(a) * 10 * s, 6 * s, 3.4 * s, ripe ? crop.fruit : '#a8c256');
    }
    ellipse(ctx, x, y, 7 * s, 7 * s, crop.fruitDark);
  } else if (crop.id === 'berry') {
    for (const [ox, oy] of [[-7, 0], [0, -6], [7, 0], [-3, 6], [4, 6]]) {
      ellipse(ctx, x + ox * s, y + oy * s, 5 * s, 5 * s, c);
      ellipse(ctx, x + ox * s - 1.6 * s, y + oy * s - 1.6 * s, 1.6 * s, 1.2 * s, crop.accent);
    }
  } else {
    ellipse(ctx, x, y, 15 * s, 11 * s, c);
    ctx.strokeStyle = crop.fruitDark;
    ctx.lineWidth = 2;
    for (const k of [-0.55, 0, 0.55]) {
      ctx.beginPath();
      ctx.ellipse(x + k * 12 * s, y, 6 * s, 10 * s, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = crop.leaf;
    ctx.fillRect(x - 2 * s, y - 15 * s, 4 * s, 6 * s);
  }
}

/** One plant at its stage: seed dots, sprout, leafy bush, buds, ripe fruit. */
function drawPlant(ctx, crop, stage, x, y, scale, sway) {
  const s = scale;
  ctx.save();
  ctx.translate(x + sway, y);
  if (stage === 0) {
    ctx.fillStyle = '#5d4028';
    for (const ox of [-12, 0, 12]) ellipse(ctx, ox * s, 2 * s, 4 * s, 2.6 * s, '#5d4028');
    drawLeaf(ctx, 0, -2 * s, 6 * s, -0.7, crop.leaf);
  } else if (stage === STAGE_SPROUT) {
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 3 * s;
    ctx.beginPath();
    ctx.moveTo(0, 4 * s);
    ctx.lineTo(0, -10 * s);
    ctx.stroke();
    drawLeaf(ctx, 0, -10 * s, 13 * s, -0.5, crop.leaf);
    drawLeaf(ctx, 0, -10 * s, 13 * s, Math.PI + 0.5, crop.leaf);
  } else {
    const bush = stage === STAGE_LEAFY ? 0.8 : 1;
    for (let i = 0; i < 9; i += 1) {
      const a = (i / 9) * Math.PI * 2 + 0.4;
      drawLeaf(ctx, Math.cos(a) * 9 * s * bush, -8 * s + Math.sin(a) * 6.5 * s * bush, 21 * s * bush, a, crop.leaf);
    }
    ellipse(ctx, 0, -8 * s, 16 * s * bush, 12.5 * s * bush, crop.leaf);
    ellipse(ctx, -6 * s, -13 * s, 8 * s * bush, 6 * s * bush, crop.leaf);
    if (stage === STAGE_BUDDING) {
      drawFruit(ctx, crop, -11 * s, -12 * s, 0.55 * s, false);
      drawFruit(ctx, crop, 11 * s, -6 * s, 0.5 * s, false);
    }
    if (stage === STAGE_RIPE) {
      drawFruit(ctx, crop, -14 * s, -10 * s, 0.95 * s, true);
      drawFruit(ctx, crop, 13 * s, -14 * s, 1.05 * s, true);
      drawFruit(ctx, crop, 0, -2 * s, 0.9 * s, true);
    }
  }
  ctx.restore();
}

function drawBed(ctx, state, index) {
  const bed = state.beds[index];
  const rect = bedRect(index);
  const sway = Math.sin(state.time * 1.6 + index * 1.7) * 1.6;
  ctx.fillStyle = PALETTE.woodDark;
  rounded(ctx, rect.x - 3, rect.y - 3, rect.w + 6, rect.h + 6, 8);
  ctx.fill();
  ctx.fillStyle = mixColor(PALETTE.soilDry, PALETTE.soilWet, bed.moisture);
  rounded(ctx, rect.x + 3, rect.y + 3, rect.w - 6, rect.h - 6, 6);
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.16)';
  for (let r = 0; r < 3; r += 1) ctx.fillRect(rect.x + 10, rect.y + 18 + r * 28, rect.w - 20, 3);
  if (bed.crop >= 0) {
    const crop = CROPS[bed.crop];
    const stage = stageOf(bed.growth);
    drawPlant(ctx, crop, stage, rect.cx, rect.cy + 16, 1.25, sway);
    if (stage >= STAGE_LEAFY) {
      drawPlant(ctx, crop, Math.max(1, stage - 1), rect.cx - 38, rect.cy + 24, 0.8, sway * 0.7);
      drawPlant(ctx, crop, Math.max(1, stage - 1), rect.cx + 38, rect.cy + 24, 0.8, sway * 0.7);
    }
    if (stage === STAGE_RIPE) {
      ctx.fillStyle = PALETTE.ripe;
      ctx.font = `bold 15px ${'system-ui, sans-serif'}`;
      ctx.textAlign = 'center';
      const bob = Math.sin(state.time * 3 + index) * 2;
      ctx.fillText('RIPE!', rect.cx, rect.y + 16 + bob);
      ctx.strokeStyle = 'rgba(255,230,109,0.8)';
      ctx.lineWidth = 2;
      rounded(ctx, rect.x + 1, rect.y + 1, rect.w - 2, rect.h - 2, 7);
      ctx.stroke();
    }
    if (bed.moisture < 0.25 && stage !== STAGE_RIPE) {
      ctx.fillStyle = PALETTE.water;
      ctx.font = 'bold 13px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('💧 dry', rect.cx, rect.y + 16);
    }
  } else {
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.font = '12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('empty bed', rect.cx, rect.cy + 4);
  }
  // The moisture bar under every bed: blue is wet, empty is thirsty.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(rect.x + 8, rect.y + rect.h - 11, rect.w - 16, 5);
  ctx.fillStyle = PALETTE.water;
  ctx.fillRect(rect.x + 8, rect.y + rect.h - 11, (rect.w - 16) * bed.moisture, 5);
  if (bed.pest) {
    const px = rect.cx + 26;
    const py = rect.cy - 18 + Math.sin(state.time * 6 + index) * 2;
    ellipse(ctx, px, py, 9, 7, '#7ac74f');
    ellipse(ctx, px + 7, py - 3, 4, 3.4, '#4e8f33');
    ctx.strokeStyle = '#3c6e27';
    ctx.lineWidth = 2;
    for (let leg = 0; leg < 3; leg += 1) {
      ctx.beginPath();
      ctx.moveTo(px - 6 + leg * 6, py + 5);
      ctx.lineTo(px - 9 + leg * 6, py + 11);
      ctx.stroke();
    }
    ctx.fillStyle = PALETTE.danger;
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', px, py - 14);
    ctx.strokeStyle = PALETTE.danger;
    ctx.lineWidth = 2.5;
    rounded(ctx, rect.x + 1, rect.y + 1, rect.w - 2, rect.h - 2, 7);
    ctx.stroke();
  }
  if (bed.sparkle > 0) {
    ctx.fillStyle = `rgba(255,230,109,${bed.sparkle})`;
    for (let i = 0; i < 5; i += 1) {
      const a = i * 1.26 + state.time * 4;
      ellipse(ctx, rect.cx + Math.cos(a) * 26, rect.cy + Math.sin(a) * 16, 3, 3, `rgba(255,230,109,${bed.sparkle})`);
    }
  }
}

function drawWell(ctx) {
  ellipse(ctx, WELL.x, WELL.y + 16, 34, 10, 'rgba(0,0,0,0.2)');
  ctx.fillStyle = '#9a8f7d';
  rounded(ctx, WELL.x - 26, WELL.y - 8, 52, 28, 6);
  ctx.fill();
  ellipse(ctx, WELL.x, WELL.y - 8, 26, 9, '#4db2e8');
  ctx.fillStyle = '#7a4a26';
  ctx.fillRect(WELL.x - 28, WELL.y - 44, 6, 38);
  ctx.fillRect(WELL.x + 22, WELL.y - 44, 6, 38);
  ctx.fillStyle = '#c65b3f';
  ctx.beginPath();
  ctx.moveTo(WELL.x - 36, WELL.y - 42);
  ctx.lineTo(WELL.x, WELL.y - 60);
  ctx.lineTo(WELL.x + 36, WELL.y - 42);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('WELL', WELL.x, WELL.y + 36);
}

function drawStall(ctx, state) {
  const { x, y, w, h } = STALL;
  ellipse(ctx, x + w / 2, y + h + 4, 48, 9, 'rgba(0,0,0,0.2)');
  ctx.fillStyle = '#8a5a33';
  ctx.fillRect(x + 6, y + 22, w - 12, h - 22);
  for (let i = 0; i < 5; i += 1) {
    ctx.fillStyle = i % 2 ? '#fff3d6' : '#e4572e';
    ctx.fillRect(x + i * (w / 5), y, w / 5, 18);
  }
  ctx.fillStyle = '#6f4525';
  ctx.fillRect(x + 4, y + 18, 5, h - 18);
  ctx.fillRect(x + w - 9, y + 18, 5, h - 18);
  // Crates of the day's produce on the counter.
  drawFruit(ctx, CROPS[0], x + 22, y + 40, 0.8, true);
  drawFruit(ctx, CROPS[4], x + 46, y + 42, 0.8, true);
  drawFruit(ctx, CROPS[2], x + 68, y + 38, 0.75, true);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('MARKET', x + w / 2, y + h + 18);
  if (state.saleTimer > 0) {
    ctx.fillStyle = PALETTE.coin;
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.fillText(`+${state.lastSale} coins!`, x + w / 2, y - 14 - (1.6 - state.saleTimer) * 8);
  }
}

function drawScarecrow(ctx, state) {
  if (!state.upgrades.scarecrow) return;
  const x = 640;
  const y = 570;
  ctx.fillStyle = '#7a4a26';
  ctx.fillRect(x - 3, y - 30, 6, 62);
  ctx.fillRect(x - 26, y - 18, 52, 5);
  ctx.fillStyle = '#d9a441';
  ctx.fillRect(x - 16, y - 16, 32, 26);
  ellipse(ctx, x, y - 38, 11, 11, '#f2d5a0');
  ctx.fillStyle = '#b7791f';
  ctx.fillRect(x - 16, y - 48, 32, 6);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 10px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SCARECROW', x, y + 44);
}

function drawSprinkler(ctx, state) {
  if (!state.upgrades.sprinkler) return;
  const x = 640;
  const y = 150;
  ellipse(ctx, x, y, 8, 6, '#3aa7c9');
  ctx.strokeStyle = 'rgba(87,199,255,0.55)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i += 1) {
    const a = Math.PI * (0.15 + i * 0.18) + Math.sin(state.time * 2) * 0.06;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(a) * 46, y - Math.sin(a) * 30 + 18);
    ctx.stroke();
  }
}

/** The gardener, straw hat on, watering can in hand, droplets flying. */
function drawGardener(ctx, state) {
  const g = state.gardener;
  const bob = Math.abs(Math.sin(g.walkPhase)) * 2.4;
  const x = g.x;
  const y = g.y - bob;
  ellipse(ctx, x, g.y + 26, 20, 6, 'rgba(0,0,0,0.25)');
  const legSwing = Math.sin(g.walkPhase) * 6;
  ctx.fillStyle = '#3f6d8e';
  ctx.fillRect(x - 9 + legSwing * 0.4, y + 12, 7, 15);
  ctx.fillRect(x + 2 - legSwing * 0.4, y + 12, 7, 15);
  ctx.fillStyle = '#2e7d5b';
  rounded(ctx, x - 12, y - 12, 24, 27, 6);
  ctx.fill();
  ctx.fillStyle = '#f4b942';
  ctx.fillRect(x - 12, y - 12, 24, 8);
  ellipse(ctx, x, y - 22, 11, 11, '#f2c094');
  ctx.fillStyle = '#e8c85a';
  ellipse(ctx, x, y - 29, 19, 6, '#e8c85a');
  ctx.fillRect(x - 10, y - 38, 20, 9);
  ctx.fillStyle = '#c99a2e';
  ctx.fillRect(x - 10, y - 31, 20, 3);
  // The watering can, always in the forward hand.
  const canX = x + g.facing * 22;
  const canY = y + 2;
  const tilt = g.watering > 0 ? g.facing * 0.5 : g.facing * 0.12;
  ctx.save();
  ctx.translate(canX, canY);
  ctx.rotate(tilt);
  ctx.fillStyle = '#2aa7b8';
  rounded(ctx, -10, -8, 20, 16, 4);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(g.facing * 9, -2);
  ctx.lineTo(g.facing * 22, -9);
  ctx.lineTo(g.facing * 22, -4);
  ctx.lineTo(g.facing * 9, 3);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#1d7c8a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(-g.facing * 8, -2, 7, -1.2, 1.2);
  ctx.stroke();
  ellipse(ctx, 0, -8, 7, 3, '#7fd8e8');
  ctx.restore();
  ctx.strokeStyle = '#f2c094';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + g.facing * 10, y - 4);
  ctx.lineTo(canX - g.facing * 4, canY - 2);
  ctx.stroke();
  // Water in flight.
  ctx.fillStyle = PALETTE.water;
  for (const d of state.droplets) ellipse(ctx, d.x, d.y, 2.6, 3.6, PALETTE.water);
}

function drawWeatherFx(ctx, state) {
  if (state.weather === WEATHER_RAIN) {
    ctx.strokeStyle = 'rgba(140,200,255,0.6)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 46; i += 1) {
      const rx = 250 + ((i * 173 + Math.floor(state.time * 260)) % 780);
      const ry = 160 + ((i * 97 + Math.floor(state.time * 420)) % 480);
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 5, ry + 15);
      ctx.stroke();
    }
  }
  if (state.season === 2) {
    ctx.fillStyle = 'rgba(240,150,60,0.8)';
    for (let i = 0; i < 12; i += 1) {
      const lx = 260 + ((i * 149 + Math.floor(state.time * 30)) % 760);
      const ly = 170 + ((i * 71 + Math.floor(state.time * 44)) % 460);
      ellipse(ctx, lx + Math.sin(state.time * 2 + i) * 8, ly, 5, 3, 'rgba(240,150,60,0.8)');
    }
  }
  if (state.season === 3) {
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    for (let i = 0; i < 30; i += 1) {
      const sx = 250 + ((i * 131 + Math.floor(state.time * 18)) % 780);
      const sy = 160 + ((i * 83 + Math.floor(state.time * 55)) % 470);
      ellipse(ctx, sx + Math.sin(state.time + i) * 6, sy, 2.6, 2.6, 'rgba(255,255,255,0.9)');
    }
  }
  // Three butterflies on lazy deterministic loops.
  for (let i = 0; i < 3; i += 1) {
    const bx = 420 + i * 220 + Math.sin(state.time * 0.7 + i * 2.1) * 60;
    const by = 300 + i * 90 + Math.cos(state.time * 1.1 + i) * 26;
    const flap = Math.abs(Math.sin(state.time * 14 + i)) * 5 + 2;
    ellipse(ctx, bx - flap, by, flap, 4, ['#ff8fab', '#ffd94d', '#9be7ff'][i]);
    ellipse(ctx, bx + flap, by, flap, 4, ['#ff8fab', '#ffd94d', '#9be7ff'][i]);
  }
}

function drawFloaters(ctx, state) {
  ctx.textAlign = 'center';
  for (const f of state.floaters) {
    ctx.globalAlpha = Math.min(1, f.t / 0.6);
    ctx.font = 'bold 17px system-ui, sans-serif';
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillText(f.text, f.x + 1.5, f.y + 1.5);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  function resize() {
    const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
    canvas.width = Math.round(FIELD.width * scale);
    canvas.height = Math.round(FIELD.height * scale);
    canvas.style.width = `${canvas.width}px`;
    canvas.style.height = `${canvas.height}px`;
  }
  window.addEventListener('resize', resize);
  resize();

  function draw(state, screen, best) {
    ctx.setTransform(canvas.width / FIELD.width, 0, 0, canvas.height / FIELD.height, 0, 0);
    drawSky(ctx, state);
    for (let i = 0; i < BEDS.cols * BEDS.rows; i += 1) drawBed(ctx, state, i);
    drawWell(ctx);
    drawStall(ctx, state);
    drawScarecrow(ctx, state);
    drawSprinkler(ctx, state);
    drawGardener(ctx, state);
    drawWeatherFx(ctx, state);
    drawFloaters(ctx, state);
    drawHud(ctx, state);
    drawOverlays(ctx, state, screen, best);
  }

  return { draw };
}
