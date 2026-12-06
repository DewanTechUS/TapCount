/**
 * history.js — Counting history: save past counts, back them up, restore them.
 *
 * Where the data lives:
 *   - Always on the user's device (localStorage, via storage.js).
 *   - Optionally in the user's own cloud: "Back up" creates a file and hands it to
 *     the system, so the USER chooses where it goes (Google Drive, iCloud Drive,
 *     OneDrive, Dropbox, email, a folder…). TapCount itself never uploads anything.
 *
 * How "Back up" works on each platform (see saveFile):
 *   Android / iOS app  → native share sheet (Capacitor Filesystem + Share plugins)
 *   Desktop / Chrome   → "Save As" window (File System Access API)
 *   Phone browsers     → share sheet (Web Share API)
 *   Anything else      → normal file download
 */
const CountHistory = (() => {
  'use strict';

  /** Backup file format version. Bump if the file layout ever changes. */
  const BACKUP_FORMAT = 1;

  let entries = AppStorage.loadHistory(); // newest first

  /* ------------------------------------------------------------------ */
  /* Reading & changing the history                                      */
  /* ------------------------------------------------------------------ */

  /** All saved entries, newest first. */
  function list() {
    return entries.slice();
  }

  /** Number of saved entries and the sum of all their counts. */
  function totals() {
    return {
      entries: entries.length,
      taps: entries.reduce((sum, entry) => sum + entry.count, 0),
    };
  }

  /** Saves a count. Returns the new entry. */
  function add(count, label = '') {
    const entry = {
      id: createId(),
      count,
      label: label.trim().slice(0, 40),
      savedAt: new Date().toISOString(),
    };
    entries.unshift(entry);
    persist();
    return entry;
  }

  /** Deletes one entry by id. */
  function remove(id) {
    entries = entries.filter((entry) => entry.id !== id);
    persist();
  }

  /** Deletes everything. */
  function clear() {
    entries = [];
    persist();
  }

  function persist() {
    entries = entries.slice(0, AppStorage.MAX_HISTORY);
    AppStorage.saveHistory(entries);
  }

  /** A unique id (crypto.randomUUID isn't available everywhere, e.g. plain http). */
  function createId() {
    if (window.crypto?.randomUUID) return window.crypto.randomUUID();
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  }

  /* ------------------------------------------------------------------ */
  /* Backup files                                                        */
  /* ------------------------------------------------------------------ */

  /** The full history as a backup file (JSON text). */
  function toBackupJson() {
    return JSON.stringify({
      app: 'TapCount',
      format: BACKUP_FORMAT,
      exportedAt: new Date().toISOString(),
      entries,
    }, null, 2);
  }

  /** The history as a spreadsheet file (CSV text: Date, Time, Name, Count). */
  function toCsv() {
    const quote = (text) => `"${String(text).replace(/"/g, '""')}"`;
    const rows = entries.map((entry) => {
      const date = new Date(entry.savedAt);
      return [
        date.toLocaleDateString(),
        date.toLocaleTimeString(),
        quote(entry.label || ''),
        entry.count,
      ].join(',');
    });
    return ['Date,Time,Name,Count', ...rows].join('\r\n');
  }

  /**
   * Restores entries from a backup file's text. Existing entries are kept;
   * entries already present (same id) are skipped.
   * @returns {number} how many new entries were added
   * @throws  {Error} if the file isn't a TapCount backup
   */
  function importBackup(text) {
    let data;
    try {
      data = JSON.parse(text);
    } catch (error) {
      throw new Error('This file is not a TapCount backup.');
    }

    const incoming = Array.isArray(data) ? data : data?.entries;
    if (!Array.isArray(incoming)) throw new Error('This file is not a TapCount backup.');

    const knownIds = new Set(entries.map((entry) => entry.id));
    const fresh = incoming.filter((entry) => AppStorage.isValidHistoryEntry(entry) && !knownIds.has(entry.id));

    entries = [...entries, ...fresh].sort((a, b) => Date.parse(b.savedAt) - Date.parse(a.savedAt));
    persist();
    return fresh.length;
  }

  /** File name like "TapCount-backup-2026-12-06.json". */
  function fileName(kind, extension) {
    const today = new Date().toISOString().slice(0, 10);
    return `TapCount-${kind}-${today}.${extension}`;
  }

  /* ------------------------------------------------------------------ */
  /* Saving a file on each platform                                      */
  /* ------------------------------------------------------------------ */

  /**
   * Hands a text file to the user so they can save it anywhere they like.
   * @returns {Promise<'shared'|'saved'|'downloaded'|'cancelled'>}
   */
  async function saveFile(name, text, mimeType) {
    const capacitor = window.Capacitor;
    const isNativeApp = capacitor?.isNativePlatform?.();

    // 1. Android / iOS app: write a temporary file, then open the native share sheet.
    if (isNativeApp && capacitor.Plugins?.Filesystem && capacitor.Plugins?.Share) {
      return shareWithNativeApp(capacitor.Plugins, name, text);
    }

    // 2. Desktop browsers + desktop app: a real "Save As" window.
    if (typeof window.showSaveFilePicker === 'function') {
      return saveWithPicker(name, text, mimeType);
    }

    // 3. Phone browsers: the system share sheet (Drive, iCloud, email…).
    const file = new File([text], name, { type: mimeType });
    if (navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: name });
        return 'shared';
      } catch (error) {
        if (error.name === 'AbortError') return 'cancelled';
        // fall through to a plain download
      }
    }

    // 4. Everything else: a normal download.
    downloadFile(name, text, mimeType);
    return 'downloaded';
  }

  async function shareWithNativeApp(plugins, name, text) {
    const written = await plugins.Filesystem.writeFile({
      path: name,
      data: text,
      directory: 'CACHE',
      encoding: 'utf8',
    });
    try {
      await plugins.Share.share({ title: name, files: [written.uri] });
      return 'shared';
    } catch (error) {
      if (/cancel/i.test(error?.message || '')) return 'cancelled';
      throw error;
    }
  }

  async function saveWithPicker(name, text, mimeType) {
    const extension = name.slice(name.lastIndexOf('.'));
    try {
      const handle = await window.showSaveFilePicker({
        suggestedName: name,
        types: [{ description: extension === '.csv' ? 'Spreadsheet (CSV)' : 'TapCount backup', accept: { [mimeType]: [extension] } }],
      });
      const writable = await handle.createWritable();
      await writable.write(text);
      await writable.close();
      return 'saved';
    } catch (error) {
      if (error.name === 'AbortError') return 'cancelled';
      downloadFile(name, text, mimeType); // picker blocked (e.g. in an iframe): fall back
      return 'downloaded';
    }
  }

  function downloadFile(name, text, mimeType) {
    const url = URL.createObjectURL(new Blob([text], { type: mimeType }));
    const link = document.createElement('a');
    link.href = url;
    link.download = name;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  /** Back up the full history (JSON). */
  function backup() {
    return saveFile(fileName('backup', 'json'), toBackupJson(), 'application/json');
  }

  /** Export the history for spreadsheets (CSV). */
  function exportCsv() {
    return saveFile(fileName('history', 'csv'), toCsv(), 'text/csv');
  }

  return { list, totals, add, remove, clear, toBackupJson, toCsv, importBackup, backup, exportCsv };
})();
