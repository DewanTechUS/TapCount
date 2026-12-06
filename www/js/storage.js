/**
 * storage.js — Saves and loads everything the app remembers.
 *
 * All data lives on the user's own device (localStorage).
 * Nothing is ever sent anywhere.
 */
const AppStorage = (() => {
  'use strict';

  /** The key used inside localStorage. Bump "v1" if the data shape ever changes. */
  const STORAGE_KEY = 'tapcount:v1';

  /** Values used the very first time the app opens. */
  const DEFAULTS = Object.freeze({
    count: 0,
    themeId: 'midnight',
    soundOn: true,
    soundId: 'tick-classic',
    volume: 70,          // 0–100
    vibrationOn: true,
    tapKey: 'Space',     // keyboard / input-device key that counts a tap
  });

  /**
   * Returns the saved state merged over the defaults.
   * If storage is unavailable or corrupted, it safely falls back to defaults.
   */
  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
      return { ...DEFAULTS, ...saved };
    } catch (error) {
      return { ...DEFAULTS };
    }
  }

  /** Saves the whole state object. Fails silently (e.g. private browsing). */
  function save(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      /* Storage blocked or full — the app keeps working, it just won't remember. */
    }
  }

  return { DEFAULTS, load, save };
})();
