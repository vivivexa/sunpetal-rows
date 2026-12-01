// The year's calendar: four seasons of seven days, each with its own sky,
// weather habits and drying rate. The HUD calendar strip is drawn straight
// from these tables, so what the player plans around is what the world does.

import { DAYS_PER_SEASON } from './config.js';
import { hashOf } from './random.js';

export const SEASON_SPRING = 0;
export const SEASON_SUMMER = 1;
export const SEASON_AUTUMN = 2;
export const SEASON_WINTER = 3;

export const SEASONS = [
  { name: 'Spring', short: 'SPR', skyTop: '#8fd0ff', skyLow: '#dff6ff', grass: '#71b657',
    dryRate: 0.010, chip: '#8fe388' },
  { name: 'Summer', short: 'SUM', skyTop: '#57b6ff', skyLow: '#c8f2ff', grass: '#69a84f',
    dryRate: 0.016, chip: '#ffd94d' },
  { name: 'Autumn', short: 'AUT', skyTop: '#ffb26b', skyLow: '#ffe9c4', grass: '#8aa34e',
    dryRate: 0.012, chip: '#ff9f43' },
  { name: 'Winter', short: 'WIN', skyTop: '#a8c4e8', skyLow: '#eef4ff', grass: '#9db8a4',
    dryRate: 0.006, chip: '#bfe3ff' },
];

export const WEATHER_SUNNY = 'Sunny';
export const WEATHER_RAIN = 'Rain';
export const WEATHER_HEAT = 'Heatwave';
export const WEATHER_CLOUDY = 'Cloudy';

/** The season index (0..3) a 1-based day belongs to. */
export function seasonOfDay(day) {
  return Math.min(3, Math.floor((day - 1) / DAYS_PER_SEASON));
}

/** The day within its season, 1..7 — the calendar dot that lights up. */
export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

/** The day's weather, stable for a given seed and day. */
export function weatherForDay(seed, day) {
  const roll = hashOf(seed, day, 77);
  const season = seasonOfDay(day);
  if (season === SEASON_SUMMER && roll < 0.3) return WEATHER_HEAT;
  if (roll < 0.28) return WEATHER_RAIN;
  if (roll < 0.5) return WEATHER_CLOUDY;
  return WEATHER_SUNNY;
}

/** Soil drying multiplier for the weather: heat drinks, rain gives back. */
export function weatherDryFactor(weather) {
  if (weather === WEATHER_HEAT) return 1.9;
  if (weather === WEATHER_RAIN) return 0;
  if (weather === WEATHER_CLOUDY) return 0.7;
  return 1;
}

/** The little label the calendar shows beside the day. */
export function weatherIcon(weather) {
  if (weather === WEATHER_RAIN) return '☂';
  if (weather === WEATHER_HEAT) return '☀';
  if (weather === WEATHER_CLOUDY) return '☁';
  return '✿';
}
