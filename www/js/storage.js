/**
 * storage.js — Saves and loads everything the app remembers.
 *
 * Two separate records, both stored ONLY on the user's own device (localStorage):
 *   tapcount:v1          → current count + settings
 *   tapcount:history:v1  → saved counting history (list of past counts)
 *
 * Nothing is ever sent anywhere. Users can copy their history to the cloud
 * themselves with Back up (see history.js).
 */
const AppStorage = (() => {
  'use strict';

  const STATE_KEY = 'tapcount:v1';
  const HISTORY_KEY = 'tapcount:history:v1';

  /** The most history entries we keep (oldest are dropped first). */
  const MAX_HISTORY = 1000;

  /** Values used the very first time the app opens. */
  const DEFAULTS = Object.freeze({
    count: 0,
    themeId: 'orchard',
    soundOn: true,
    soundId: 'tick-classic',
    volume: 70,          // 0–100
    vibrationOn: true,
    tapKey: 'Space',     // keyboard / input-device key that counts a tap
  });

  /** Reads JSON from localStorage; returns `fallback` if missing or broken. */
  function readJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (error) {
      return fallback;
    }
  }

  /** Writes JSON to localStorage. Fails silently (e.g. private browsing). */
  function writeJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      return false; // storage blocked or full: the app keeps working, it just won't remember
    }
  }

  /** Returns the saved count + settings, merged over the defaults. */
  function load() {
    const saved = readJson(STATE_KEY, {});
    return { ...DEFAULTS, ...(saved && typeof saved === 'object' ? saved : {}) };
  }

  /** Saves the count + settings. */
  function save(state) {
    writeJson(STATE_KEY, state);
  }

  /**
   * Returns the history list, newest first.
   * Each entry: { id, count, label, savedAt }  (savedAt = ISO date string)
   */
  function loadHistory() {
    const list = readJson(HISTORY_KEY, []);
    return Array.isArray(list) ? list.filter(isValidHistoryEntry) : [];
  }

  /** Saves the history list (trimmed to MAX_HISTORY). */
  function saveHistory(list) {
    return writeJson(HISTORY_KEY, list.slice(0, MAX_HISTORY));
  }

  /** True if an object looks like a real history entry (protects against bad imports). */
  function isValidHistoryEntry(entry) {
    return Boolean(entry)
      && typeof entry.id === 'string'
      && Number.isInteger(entry.count) && entry.count >= 0
      && typeof entry.savedAt === 'string' && !Number.isNaN(Date.parse(entry.savedAt))
      && (entry.label === undefined || typeof entry.label === 'string');
  }

  return { DEFAULTS, MAX_HISTORY, load, save, loadHistory, saveHistory, isValidHistoryEntry };
})();
