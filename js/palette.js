/*
 * palette.js — one colour for each kind of quantity, used on every page.
 *   PLACE     a place value: ones, tens, hundreds … crore (the signs ௰ ௱ ௲ take the colour of their place)
 *   INK       the same colours dark enough for text
 *   ZERO      an empty place in modern writing
 *   MATERIAL  what is being reckoned: gold, paddy, rice, land, water, stone, length, weight, time
 *   SECTION   the book's sections of rules, and SYSTEM the unit systems, mapped to a material
 * No place colour is also a material colour, so a colour never means two things.
 * Works in the browser (window.Palette) and in Node (module.exports).
 */
(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) module.exports = factory();
  else root.Palette = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const PLACE = { 1: '#007aff', 10: '#ff9500', 100: '#34c759', 1000: '#af52de', 10000: '#ff2d55', 100000: '#30b0c7', 1000000: '#5856d6', 10000000: '#c0492b' };
  const INK = { 1: '#0066cc', 10: '#9a5200', 100: '#1d7a36', 1000: '#8a35b5', 10000: '#c4123f', 100000: '#0b6f96', 1000000: '#4a48b8', 10000000: '#96331b' };
  const ZERO = '#d70015';
  const MATERIAL = { gold: '#e0a800', paddy: '#8a9a2b', rice: '#c9b458', land: '#a2845e', water: '#32ade6', stone: '#7a7f87', length: '#2a9d8f', weight: '#b5651d', time: '#4f6d8f', general: '#aeaeb2' };
  const SECTION = { 'நிலம்': 'land', 'பொன்': 'gold', 'நெல்': 'paddy', 'அரிசி': 'rice', 'நீர்': 'water', 'கல்': 'stone', 'கால்': 'length', 'பொது': 'general' };
  const SYSTEM = { length: 'length', weight_gold: 'gold', weight_coin: 'gold', weight_commercial: 'weight', weight_commodity: 'weight', capacity: 'paddy', land: 'land', time: 'time', counting: 'general' };
  /** the place a value belongs to: 2000 → 1000, 40 → 10, 3,00,000 → 1,00,000 (lakhs and crores are the old groups) */
  const placeOf = (v) => [10000000, 100000, 1000, 100, 10, 1].find((p) => Number(v) >= p) || 1;
  const section = (name) => MATERIAL[SECTION[name] || 'general'];
  const system = (id) => MATERIAL[SYSTEM[id] || 'general'];
  /** a small coloured dot to put before a name */
  const dot = (colour) => `<i class="qdot" style="--qc:${colour}" aria-hidden="true"></i>`;
  return { PLACE, INK, ZERO, MATERIAL, SECTION, SYSTEM, placeOf, section, system, dot };
});
