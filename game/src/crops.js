// The five crops of Sunpetal Rows. Each one has its own pace, price and
// favourite season, and passes through the same five visible stages —
// seed, sprout, leafy, budding, ripe — so a screenshot can show a whole
// garden mid-journey at a glance.

export const STAGE_SEED = 0;
export const STAGE_SPROUT = 1;
export const STAGE_LEAFY = 2;
export const STAGE_BUDDING = 3;
export const STAGE_RIPE = 4;
export const STAGE_NAMES = ['Seed', 'Sprout', 'Leafy', 'Budding', 'Ripe'];

export const CROPS = [
  { id: 'tomato', name: 'Tomato', growSeconds: 34, basePrice: 9, seedPrice: 6, favourite: 1,
    leaf: '#3e9e4f', fruit: '#e83a30', fruitDark: '#b71f1a', accent: '#ffb3ab' },
  { id: 'carrot', name: 'Carrot', growSeconds: 26, basePrice: 7, seedPrice: 5, favourite: 0,
    leaf: '#57b24a', fruit: '#f07f13', fruitDark: '#c25e08', accent: '#ffd9a8' },
  { id: 'sunflower', name: 'Sunflower', growSeconds: 46, basePrice: 13, seedPrice: 8, favourite: 1,
    leaf: '#4c9a45', fruit: '#ffc61a', fruitDark: '#8a5a1d', accent: '#fff3b0' },
  { id: 'berry', name: 'Berry', growSeconds: 54, basePrice: 16, seedPrice: 10, favourite: 0,
    leaf: '#357a4a', fruit: '#7b4fd0', fruitDark: '#53308f', accent: '#d9c6ff' },
  { id: 'pumpkin', name: 'Pumpkin', growSeconds: 70, basePrice: 24, seedPrice: 12, favourite: 2,
    leaf: '#4f9440', fruit: '#f59e0b', fruitDark: '#b96f06', accent: '#ffe1a8' },
];

export const CROP_COUNT = CROPS.length;

/** The visible stage of a growth fraction in [0, 1]. */
export function stageOf(growth) {
  if (growth >= 1) return STAGE_RIPE;
  if (growth >= 0.68) return STAGE_BUDDING;
  if (growth >= 0.38) return STAGE_LEAFY;
  if (growth >= 0.13) return STAGE_SPROUT;
  return STAGE_SEED;
}

/** How fast a crop grows in a season: favourites race, winter crawls. */
export function seasonGrowthFactor(crop, season, hasGreenhouse) {
  if (season === 3) return hasGreenhouse ? 0.95 : 0.45;
  if (crop.favourite === season) return 1.55;
  if (season === 2 && crop.id === 'pumpkin') return 1.7;
  return 1;
}

/** How much the market loves a crop in a season (pumpkins rule autumn). */
export function seasonPriceFactor(crop, season) {
  if (crop.id === 'pumpkin' && season === 2) return 1.6;
  if (crop.id === 'sunflower' && season === 1) return 1.4;
  if (crop.favourite === season) return 1.2;
  if (season === 3) return 1.3;
  return 1;
}

/** A fresh empty bed: no crop, dry-ish soil, no pest. */
export function emptyBed() {
  return { crop: -1, growth: 0, moisture: 0.35, pest: false, sparkle: 0 };
}
