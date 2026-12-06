/**
 * themes.js — The 10 color themes and the code that applies them.
 *
 * Each theme sets a few CSS variables. Every color in styles.css is built
 * from these, so adding a new theme is just adding one entry to THEMES.
 */
const ThemeManager = (() => {
  'use strict';

  /**
   * bg / bg2   : page background (bg2 is the soft glow in the middle)
   * sheet      : background of the settings panel and dialogs
   * text/muted : main and secondary text
   * accent     : highlight color (ripples, selected items, switches)
   * accentText : text drawn on top of the accent color
   * dark       : true for dark themes (controls status bar icon color)
   */
  const THEMES = [
    { id: 'midnight', name: 'Midnight', dark: true,  bg: '#0f1115', bg2: '#1c2030', sheet: '#171a22', text: '#f4f5f7', muted: '#8b90a0', accent: '#7c8cff', accentText: '#0f1115' },
    { id: 'daylight', name: 'Daylight', dark: false, bg: '#eef0f6', bg2: '#ffffff', sheet: '#ffffff', text: '#14161c', muted: '#6b7080', accent: '#4f5bd5', accentText: '#ffffff' },
    { id: 'ocean',    name: 'Ocean',    dark: true,  bg: '#03182b', bg2: '#0b3a5e', sheet: '#062236', text: '#e6f4ff', muted: '#8fb4cf', accent: '#38bdf8', accentText: '#03182b' },
    { id: 'forest',   name: 'Forest',   dark: true,  bg: '#0c1a12', bg2: '#1d3a28', sheet: '#12241a', text: '#eaf5ee', muted: '#8fb39e', accent: '#4ade80', accentText: '#0c1a12' },
    { id: 'sunset',   name: 'Sunset',   dark: true,  bg: '#220d1b', bg2: '#4d1f30', sheet: '#2c1221', text: '#fff1ea', muted: '#d8a5a0', accent: '#fb923c', accentText: '#220d1b' },
    { id: 'lavender', name: 'Lavender', dark: false, bg: '#ece6fa', bg2: '#fbf9ff', sheet: '#ffffff', text: '#2a2140', muted: '#7a6f93', accent: '#8b5cf6', accentText: '#ffffff' },
    { id: 'rose',     name: 'Rose',     dark: false, bg: '#fde6ea', bg2: '#fffafb', sheet: '#ffffff', text: '#3b1720', muted: '#9b6b75', accent: '#e11d48', accentText: '#ffffff' },
    { id: 'mono',     name: 'Mono',     dark: true,  bg: '#000000', bg2: '#161616', sheet: '#111111', text: '#ffffff', muted: '#8a8a8a', accent: '#ffffff', accentText: '#000000' },
    { id: 'neon',     name: 'Neon',     dark: true,  bg: '#09000f', bg2: '#250046', sheet: '#14001f', text: '#f5e9ff', muted: '#a08bb8', accent: '#00ffa3', accentText: '#09000f' },
    { id: 'coffee',   name: 'Coffee',   dark: true,  bg: '#1b130f', bg2: '#3a2a20', sheet: '#251a14', text: '#f6ebe1', muted: '#b39a87', accent: '#d4a373', accentText: '#1b130f' },
  ];

  /** Finds a theme by id, falling back to the first theme. */
  function getTheme(themeId) {
    return THEMES.find((theme) => theme.id === themeId) || THEMES[0];
  }

  /** Paints the whole app with the chosen theme. */
  function applyTheme(themeId) {
    const theme = getTheme(themeId);
    const root = document.documentElement.style;

    root.setProperty('--bg', theme.bg);
    root.setProperty('--bg-2', theme.bg2);
    root.setProperty('--sheet', theme.sheet);
    root.setProperty('--text', theme.text);
    root.setProperty('--muted', theme.muted);
    root.setProperty('--accent', theme.accent);
    root.setProperty('--accent-text', theme.accentText);
    document.documentElement.style.colorScheme = theme.dark ? 'dark' : 'light';

    // Browser / phone status bar color
    const metaThemeColor = document.querySelector('meta[name="theme-color"]');
    if (metaThemeColor) metaThemeColor.setAttribute('content', theme.bg);

    updateNativeStatusBar(theme);
    return theme;
  }

  /**
   * On Android/iOS builds (Capacitor), match the system status bar to the theme.
   * Does nothing in a browser or on desktop.
   */
  function updateNativeStatusBar(theme) {
    const StatusBar = window.Capacitor?.Plugins?.StatusBar;
    if (!StatusBar) return;
    // "DARK" style = light icons (for dark backgrounds), "LIGHT" = dark icons.
    StatusBar.setStyle({ style: theme.dark ? 'DARK' : 'LIGHT' }).catch(() => {});
    StatusBar.setBackgroundColor({ color: theme.bg }).catch(() => {});
  }

  return { THEMES, getTheme, applyTheme };
})();
