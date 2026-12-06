/**
 * themes.js — The 10 color themes and the code that applies them.
 *
 * Each theme sets a few CSS variables. Every color in styles.css is built
 * from these, so adding a new theme is just adding one entry to THEMES.
 *
 * Every theme mixes THREE accent colors (usually yellow, red and green),
 * so the interface feels warm and lively instead of single-colored.
 */
const ThemeManager = (() => {
  'use strict';

  /**
   * bg / bg2    : page background (bg2 is the soft glow in the middle)
   * sheet       : background of the settings / history panels and dialogs
   * text/muted  : main and secondary text
   * accent      : main highlight (the big tap button, selected items, switches)
   * accent2     : second highlight (reset/danger, ripples, decorations)
   * accent3     : third highlight (save/success, ripples, decorations)
   * accentText  : text drawn on top of the main accent color
   * dark        : true for dark themes (controls status bar icon color)
   */
  const THEMES = [
    { id: 'orchard',    name: 'Orchard',    dark: true,  bg: '#10241a', bg2: '#21503a', sheet: '#16301f', text: '#fdf6e3', muted: '#a9c2a6', accent: '#ffc83d', accent2: '#ff5d4e', accent3: '#5fd38d', accentText: '#2a1e00' },
    { id: 'sunrise',    name: 'Sunrise',    dark: false, bg: '#fde9c4', bg2: '#fff8ea', sheet: '#fffbf2', text: '#3a2414', muted: '#8a6d55', accent: '#f59e0b', accent2: '#e8453c', accent3: '#3fa34d', accentText: '#2b1700' },
    { id: 'mango',      name: 'Mango',      dark: true,  bg: '#2a1606', bg2: '#5e300b', sheet: '#351c08', text: '#fff3e0', muted: '#d6ab84', accent: '#ffb020', accent2: '#ff6b3d', accent3: '#9bd16a', accentText: '#2a1606' },
    { id: 'watermelon', name: 'Watermelon', dark: true,  bg: '#1d0f12', bg2: '#45192a', sheet: '#28131b', text: '#ffeef0', muted: '#d39aa5', accent: '#ff4f6a', accent2: '#ffd166', accent3: '#7ddc6f', accentText: '#1d0f12' },
    { id: 'lime',       name: 'Lime',       dark: false, bg: '#e2f2c8', bg2: '#f9fff0', sheet: '#ffffff', text: '#1f2a12', muted: '#6b7a55', accent: '#6fb82a', accent2: '#f2545b', accent3: '#f2b630', accentText: '#142006' },
    { id: 'ember',      name: 'Ember',      dark: true,  bg: '#1a0a07', bg2: '#4a170d', sheet: '#240e09', text: '#fff0e8', muted: '#c9978a', accent: '#ff5a36', accent2: '#ffc145', accent3: '#6fcf73', accentText: '#1a0a07' },
    { id: 'meadow',     name: 'Meadow',     dark: false, bg: '#d7ecd9', bg2: '#f6fcf5', sheet: '#ffffff', text: '#13301d', muted: '#5d7d66', accent: '#2f9e5b', accent2: '#e04f3f', accent3: '#e8b923', accentText: '#071a0e' },
    { id: 'honey',      name: 'Honey',      dark: false, bg: '#fbe7a6', bg2: '#fffbea', sheet: '#fffdf3', text: '#3b2a05', muted: '#8b7440', accent: '#e0a100', accent2: '#d9483b', accent3: '#4c9a52', accentText: '#2b1f00' },
    { id: 'charcoal',   name: 'Charcoal',   dark: true,  bg: '#141311', bg2: '#2d2a24', sheet: '#1c1b18', text: '#f5f1ea', muted: '#9c958a', accent: '#f4c95d', accent2: '#ef6f5e', accent3: '#7fcf9a', accentText: '#141311' },
    { id: 'lagoon',     name: 'Lagoon',     dark: true,  bg: '#062a26', bg2: '#0f4f45', sheet: '#0a3530', text: '#e9fbf6', muted: '#8fbfb5', accent: '#3ee0b0', accent2: '#ff7a59', accent3: '#ffd166', accentText: '#062a26' },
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
    root.setProperty('--accent-2', theme.accent2);
    root.setProperty('--accent-3', theme.accent3);
    root.setProperty('--accent-text', theme.accentText);
    document.documentElement.style.colorScheme = theme.dark ? 'dark' : 'light';
    document.documentElement.dataset.mode = theme.dark ? 'dark' : 'light';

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
