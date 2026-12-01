// SUNPETAL ROWS tuning in one place: the fixed 1280x720 logical field, the
// bed grid, the gardener, the day clock, the on-screen buttons and the palette.
// The renderer scales this field to the window, so no rule depends on pixels.

export const FIELD = { width: 1280, height: 720 };
export const STEP = 1 / 60;

/** One in-game day of tending, and the year the festival closes. */
export const DAY_SECONDS = 60;
export const DAYS_PER_SEASON = 7;
export const YEAR_DAYS = 28;

/** The garden: six columns by three rows of raised beds. */
export const BEDS = { cols: 6, rows: 3, x: 262, y: 164, w: 118, h: 104, gapX: 10, gapY: 18 };
export const BED_COUNT = BEDS.cols * BEDS.rows;

/** Where the gardener may walk: the grass between the panels. */
export const WALK = { x: 244, y: 140, w: 792, h: 520 };

export const WELL = { x: 292, y: 596, r: 30 };
export const STALL = { x: 952, y: 556, w: 84, h: 66 };

export const GARDENER = { speed: 235, bootsSpeed: 320, reach: 96, canCapacity: 6, bigCanCapacity: 12 };

export const ECONOMY = { startCoins: 24, startSeeds: 3, seedPack: 3, orderBonus: 40 };
export const PEST = { minGap: 13, maxGap: 22, scarecrowFactor: 0.3 };
export const SPRINKLER_SECONDS = 5;

/** Clickable rectangles, shared by the HUD that draws them and input. */
export const SELL_BUTTON = { x: 1062, y: 392, w: 188, h: 40 };
export const SHOP_BUTTON = { x: 1062, y: 660, w: 188, h: 40 };
export const SHOP_PANEL = { x: 340, y: 118, w: 600, h: 500 };

/** The i-th shop row (0..9): five seed packs, then five upgrades. */
export function shopRowRect(index) {
  return { x: SHOP_PANEL.x + 24, y: SHOP_PANEL.y + 92 + index * 38, w: SHOP_PANEL.w - 48, h: 34 };
}

export const PALETTE = {
  panel: 'rgba(24,48,32,0.92)',
  panelEdge: '#7fb069',
  panelSoft: 'rgba(255,255,255,0.10)',
  text: '#f7f3e3',
  muted: '#cfe3c0',
  gold: '#ffd94d',
  coin: '#ffcf3f',
  water: '#57c7ff',
  soilDry: '#b98a55',
  soilWet: '#6e4a2c',
  wood: '#8a5a33',
  woodDark: '#6f4525',
  grass: '#69a84f',
  grassDark: '#55883e',
  danger: '#ff5d5d',
  ripe: '#ffe66d',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
export const BEST_KEY = 'sunpetal-rows.best';

/** The rectangle of bed `index` (row-major). */
export function bedRect(index) {
  const col = index % BEDS.cols;
  const row = Math.floor(index / BEDS.cols);
  return {
    x: BEDS.x + col * (BEDS.w + BEDS.gapX),
    y: BEDS.y + row * (BEDS.h + BEDS.gapY),
    w: BEDS.w,
    h: BEDS.h,
    cx: BEDS.x + col * (BEDS.w + BEDS.gapX) + BEDS.w / 2,
    cy: BEDS.y + row * (BEDS.h + BEDS.gapY) + BEDS.h / 2,
  };
}

/** Linear blend of two #rrggbb colours, for soil moisture and skies. */
export function mixColor(a, b, t) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  const c = pa.map((v, i) => Math.round(v + (pb[i] - v) * Math.min(1, Math.max(0, t))));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}
