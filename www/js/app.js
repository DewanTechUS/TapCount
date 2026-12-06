/**
 * app.js — The main controller. Connects the screen to the helper modules:
 *
 *   AppStorage      (storage.js)    remembers count + settings
 *   ThemeManager    (themes.js)     the 10 themes
 *   SoundLibrary    (sounds.js)     the 50 tap sounds
 *   HapticFeedback  (haptics.js)    vibration
 *   KeyBinding      (keybinding.js) the keyboard / input-device tap key
 *
 * Sections below:
 *   1. Setup        2. Counting       3. Drawing the screen
 *   4. Settings     5. Tap key        6. Panels & dialogs
 *   7. Input events 8. Platform extras (Android back button, offline mode)
 */
(() => {
  'use strict';

  const APP_VERSION = '1.0.0';

  /** Every element the app talks to, looked up once. */
  const el = {
    tapArea:          document.getElementById('tapArea'),
    countValue:       document.getElementById('countValue'),
    countLabel:       document.getElementById('countLabel'),
    hintKey:          document.getElementById('hintKey'),
    undoButton:       document.getElementById('undoButton'),
    resetButton:      document.getElementById('resetButton'),
    soundToggle:      document.getElementById('soundToggle'),
    vibrationToggle:  document.getElementById('vibrationToggle'),
    settingsButton:   document.getElementById('settingsButton'),

    settingsOverlay:  document.getElementById('settingsOverlay'),
    closeSettings:    document.getElementById('closeSettings'),
    soundSwitch:      document.getElementById('soundSwitch'),
    volumeSlider:     document.getElementById('volumeSlider'),
    vibrationSwitch:  document.getElementById('vibrationSwitch'),
    vibrationNote:    document.getElementById('vibrationNote'),
    soundList:        document.getElementById('soundList'),
    currentSoundName: document.getElementById('currentSoundName'),
    themeGrid:        document.getElementById('themeGrid'),
    keyButton:        document.getElementById('keyButton'),
    keyLabel:         document.getElementById('keyLabel'),
    keyResetButton:   document.getElementById('keyResetButton'),
    appVersion:       document.getElementById('appVersion'),

    confirmOverlay:   document.getElementById('confirmOverlay'),
    confirmCount:     document.getElementById('confirmCount'),
    confirmCancel:    document.getElementById('confirmCancel'),
    confirmReset:     document.getElementById('confirmReset'),
  };

  /** The single source of truth: current count + all settings. */
  const state = AppStorage.load();

  /** True while waiting for the user to press their new tap key. */
  let isCapturingKey = false;

  /** The element that had focus before a panel opened (focus returns there on close). */
  let focusBeforeOverlay = null;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');


  /* ================================================================== */
  /* 1. SETUP                                                            */
  /* ================================================================== */

  function init() {
    repairInvalidState();
    SoundLibrary.setVolume(state.volume);
    ThemeManager.applyTheme(state.themeId);

    buildSoundList();
    buildThemeGrid();
    renderCount();
    renderSettings();
    el.appVersion.textContent = `v${APP_VERSION}`;

    bindEvents();
    setupAndroidBackButton();
    registerOfflineSupport();
  }

  /** Fixes any saved value that no longer makes sense (e.g. a removed sound). */
  function repairInvalidState() {
    const defaults = AppStorage.DEFAULTS;
    if (!Number.isInteger(state.count) || state.count < 0) state.count = 0;
    if (!SoundLibrary.getSound(state.soundId)) state.soundId = defaults.soundId;
    if (!ThemeManager.THEMES.some((theme) => theme.id === state.themeId)) state.themeId = defaults.themeId;
    if (!state.tapKey || KeyBinding.isReserved(state.tapKey)) state.tapKey = KeyBinding.DEFAULT_KEY;
    state.volume = Math.max(0, Math.min(100, Number(state.volume) || 0));
  }

  function saveState() {
    AppStorage.save(state);
  }


  /* ================================================================== */
  /* 2. COUNTING                                                         */
  /* ================================================================== */

  /**
   * Adds one tap.
   * @param {{x:number, y:number}|null} point  where the tap happened (null = keyboard)
   */
  function countTap(point) {
    state.count += 1;
    saveState();
    renderCount();
    playTapFeedback();
    animateTap(point);
  }

  /** Removes the last tap (never goes below zero). */
  function undoTap() {
    if (state.count === 0) return;
    state.count -= 1;
    saveState();
    renderCount();
    if (state.vibrationOn) HapticFeedback.tap();
  }

  /** Sets the count back to zero. */
  function resetCount() {
    state.count = 0;
    saveState();
    renderCount();
    if (state.vibrationOn) HapticFeedback.warning();
  }

  /** Sound + vibration for a tap, depending on the user's settings. */
  function playTapFeedback() {
    if (state.soundOn) SoundLibrary.play(state.soundId);
    if (state.vibrationOn) HapticFeedback.tap();
  }


  /* ================================================================== */
  /* 3. DRAWING THE SCREEN                                               */
  /* ================================================================== */

  /** Updates the big number, "tap/taps" label and the Undo/Reset buttons. */
  function renderCount() {
    const text = state.count.toLocaleString();
    el.countValue.textContent = text;
    el.countValue.dataset.size = fontSizeForDigits(text.length);
    el.countLabel.textContent = state.count === 1 ? 'tap' : 'taps';
    el.undoButton.disabled = state.count === 0;
    el.resetButton.disabled = state.count === 0;
  }

  /** Big numbers get a smaller font so they always fit on screen. */
  function fontSizeForDigits(length) {
    if (length <= 3) return 'xl';
    if (length <= 5) return 'lg';
    if (length <= 7) return 'md';
    return 'sm';
  }

  /** A little "bump" on the number and a ripple where you tapped. */
  function animateTap(point) {
    if (prefersReducedMotion.matches) return;

    el.countValue.animate?.(
      [{ transform: 'scale(1)' }, { transform: 'scale(1.07)' }, { transform: 'scale(1)' }],
      { duration: 160, easing: 'ease-out' },
    );

    const area = el.tapArea.getBoundingClientRect();
    const ripple = document.createElement('span');
    ripple.className = 'ripple';
    ripple.style.left = `${point ? point.x - area.left : area.width / 2}px`;
    ripple.style.top = `${point ? point.y - area.top : area.height / 2}px`;
    el.tapArea.appendChild(ripple);
    setTimeout(() => ripple.remove(), 650);
  }

  /** Syncs every setting control with the current state. */
  function renderSettings() {
    // Top-bar quick toggles
    setToggleButton(el.soundToggle, state.soundOn);
    setToggleButton(el.vibrationToggle, state.vibrationOn);

    // Feedback section
    el.soundSwitch.checked = state.soundOn;
    el.volumeSlider.value = state.volume;
    el.volumeSlider.disabled = !state.soundOn;
    el.vibrationSwitch.checked = state.vibrationOn;
    el.vibrationNote.textContent = HapticFeedback.isSupported() ? '' : 'Not available on this device';

    // Sound picker
    el.currentSoundName.textContent = soundDisplayName(state.soundId);
    for (const chip of el.soundList.querySelectorAll('[data-sound-id]')) {
      const isSelected = chip.dataset.soundId === state.soundId;
      chip.classList.toggle('is-selected', isSelected);
      chip.setAttribute('aria-pressed', String(isSelected));
    }

    // Theme picker
    for (const swatch of el.themeGrid.querySelectorAll('[data-theme-id]')) {
      const isSelected = swatch.dataset.themeId === state.themeId;
      swatch.classList.toggle('is-selected', isSelected);
      swatch.setAttribute('aria-pressed', String(isSelected));
    }

    // Tap key
    const keyName = KeyBinding.label(state.tapKey);
    el.hintKey.textContent = keyName;
    if (!isCapturingKey) el.keyLabel.textContent = keyName;
    el.keyResetButton.hidden = state.tapKey === KeyBinding.DEFAULT_KEY;
  }

  function setToggleButton(button, isOn) {
    button.setAttribute('aria-pressed', String(isOn));
    button.classList.toggle('is-off', !isOn);
  }

  /** "Ticks · Classic" style name for a sound id. */
  function soundDisplayName(soundId) {
    const group = SoundLibrary.SOUND_GROUPS.find((g) => g.sounds.some((s) => s.id === soundId));
    const sound = SoundLibrary.getSound(soundId);
    return group && sound ? `${group.name} · ${sound.name}` : '';
  }


  /* ================================================================== */
  /* 4. SETTINGS                                                         */
  /* ================================================================== */

  /** Creates the 50 sound buttons, grouped by category. */
  function buildSoundList() {
    const fragment = document.createDocumentFragment();

    for (const group of SoundLibrary.SOUND_GROUPS) {
      const section = document.createElement('div');
      section.className = 'sound-group';

      const title = document.createElement('h4');
      title.textContent = group.name;
      section.appendChild(title);

      const chips = document.createElement('div');
      chips.className = 'chips';
      for (const sound of group.sounds) {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'chip';
        chip.dataset.soundId = sound.id;
        chip.textContent = sound.name;
        chip.setAttribute('aria-label', `${group.name} ${sound.name}`);
        chips.appendChild(chip);
      }
      section.appendChild(chips);
      fragment.appendChild(section);
    }

    el.soundList.replaceChildren(fragment);
  }

  /** Creates the 10 theme preview buttons. */
  function buildThemeGrid() {
    const fragment = document.createDocumentFragment();

    for (const theme of ThemeManager.THEMES) {
      const swatch = document.createElement('button');
      swatch.type = 'button';
      swatch.className = 'theme-swatch';
      swatch.dataset.themeId = theme.id;
      swatch.style.setProperty('--swatch-bg', theme.bg);
      swatch.style.setProperty('--swatch-bg-2', theme.bg2);
      swatch.style.setProperty('--swatch-text', theme.text);
      swatch.style.setProperty('--swatch-accent', theme.accent);
      swatch.innerHTML = '<span class="swatch-dot" aria-hidden="true"></span><span class="swatch-name"></span>';
      swatch.querySelector('.swatch-name').textContent = theme.name;
      fragment.appendChild(swatch);
    }

    el.themeGrid.replaceChildren(fragment);
  }

  /** Picks a sound and plays a preview so the user hears it right away. */
  function selectSound(soundId) {
    state.soundId = soundId;
    saveState();
    renderSettings();
    SoundLibrary.play(soundId);
  }

  function selectTheme(themeId) {
    state.themeId = themeId;
    saveState();
    ThemeManager.applyTheme(themeId);
    renderSettings();
  }

  function setSoundOn(isOn) {
    state.soundOn = isOn;
    saveState();
    renderSettings();
    if (isOn) SoundLibrary.play(state.soundId);
  }

  function setVibrationOn(isOn) {
    state.vibrationOn = isOn;
    saveState();
    renderSettings();
    if (isOn) HapticFeedback.tap();
  }

  function setVolume(percent) {
    state.volume = percent;
    SoundLibrary.setVolume(percent);
    saveState();
  }


  /* ================================================================== */
  /* 5. TAP KEY (keyboard / input device)                                */
  /* ================================================================== */

  /** Waits for the next key press and makes it the new tap key. */
  function startKeyCapture() {
    isCapturingKey = true;
    el.keyButton.classList.add('is-listening');
    el.keyLabel.textContent = 'Press a key…';
  }

  function stopKeyCapture() {
    isCapturingKey = false;
    el.keyButton.classList.remove('is-listening');
    renderSettings();
  }

  /** Called with the key pressed while capturing. Escape cancels. */
  function finishKeyCapture(keyId) {
    if (!KeyBinding.isReserved(keyId)) {
      state.tapKey = keyId;
      saveState();
    }
    stopKeyCapture();
  }

  function resetTapKey() {
    state.tapKey = KeyBinding.DEFAULT_KEY;
    saveState();
    renderSettings();
  }


  /* ================================================================== */
  /* 6. PANELS & DIALOGS                                                 */
  /* ================================================================== */

  function openOverlay(overlay) {
    focusBeforeOverlay = document.activeElement;
    overlay.hidden = false;
    // Focus a safe element (the panel itself, or "Cancel") so a stray Space press changes nothing.
    overlay.querySelector('[data-autofocus]')?.focus({ preventScroll: true });
  }

  function closeOverlay(overlay) {
    if (overlay.hidden) return;
    if (isCapturingKey) stopKeyCapture();
    overlay.hidden = true;
    focusBeforeOverlay?.focus?.({ preventScroll: true });
  }

  function isAnyOverlayOpen() {
    return !el.settingsOverlay.hidden || !el.confirmOverlay.hidden;
  }

  /** Closes whichever panel is on top (confirm dialog first, then settings). */
  function closeTopOverlay() {
    if (!el.confirmOverlay.hidden) closeOverlay(el.confirmOverlay);
    else if (!el.settingsOverlay.hidden) closeOverlay(el.settingsOverlay);
  }

  function askToReset() {
    if (state.count === 0) return;
    el.confirmCount.textContent = state.count.toLocaleString();
    openOverlay(el.confirmOverlay);
  }


  /* ================================================================== */
  /* 7. INPUT EVENTS                                                     */
  /* ================================================================== */

  function bindEvents() {
    // Tapping / clicking the big area. pointerdown fires instantly (no 300ms delay).
    el.tapArea.addEventListener('pointerdown', (event) => {
      const isSecondaryMouseButton = event.pointerType === 'mouse' && event.button !== 0;
      if (isSecondaryMouseButton) return;
      countTap({ x: event.clientX, y: event.clientY });
    });
    el.tapArea.addEventListener('contextmenu', (event) => event.preventDefault());

    // iPhone needs a completed touch before it allows audio.
    document.addEventListener('touchend', SoundLibrary.unlock, { passive: true });
    document.addEventListener('click', SoundLibrary.unlock);

    // Bottom bar + top bar
    el.undoButton.addEventListener('click', undoTap);
    el.resetButton.addEventListener('click', askToReset);
    el.soundToggle.addEventListener('click', () => setSoundOn(!state.soundOn));
    el.vibrationToggle.addEventListener('click', () => setVibrationOn(!state.vibrationOn));
    el.settingsButton.addEventListener('click', () => openOverlay(el.settingsOverlay));

    // Settings sheet
    el.closeSettings.addEventListener('click', () => closeOverlay(el.settingsOverlay));
    el.soundSwitch.addEventListener('change', () => setSoundOn(el.soundSwitch.checked));
    el.vibrationSwitch.addEventListener('change', () => setVibrationOn(el.vibrationSwitch.checked));
    el.volumeSlider.addEventListener('input', () => setVolume(Number(el.volumeSlider.value)));
    el.volumeSlider.addEventListener('change', () => SoundLibrary.play(state.soundId));
    el.soundList.addEventListener('click', (event) => {
      const chip = event.target.closest('[data-sound-id]');
      if (chip) selectSound(chip.dataset.soundId);
    });
    el.themeGrid.addEventListener('click', (event) => {
      const swatch = event.target.closest('[data-theme-id]');
      if (swatch) selectTheme(swatch.dataset.themeId);
    });
    el.keyButton.addEventListener('click', () => (isCapturingKey ? stopKeyCapture() : startKeyCapture()));
    el.keyResetButton.addEventListener('click', resetTapKey);

    // Reset confirmation
    el.confirmCancel.addEventListener('click', () => closeOverlay(el.confirmOverlay));
    el.confirmReset.addEventListener('click', () => {
      resetCount();
      closeOverlay(el.confirmOverlay);
    });

    // Clicking the dark backdrop closes a panel
    for (const overlay of [el.settingsOverlay, el.confirmOverlay]) {
      overlay.addEventListener('click', (event) => {
        if (event.target === overlay) closeOverlay(overlay);
      });
    }

    // Keyboard & input devices
    window.addEventListener('keydown', handleKeyDown, true);
    window.addEventListener('keyup', handleKeyUp, true);
  }

  /**
   * Every key press goes through here.
   * Order: key capture → Escape → (ignore while a panel is open) → tap key → Backspace undo.
   */
  function handleKeyDown(event) {
    const keyId = KeyBinding.idFromEvent(event);

    if (isCapturingKey) {
      event.preventDefault();
      event.stopPropagation();
      finishKeyCapture(keyId);
      return;
    }

    if (keyId === 'Escape') {
      closeTopOverlay();
      return;
    }

    if (isAnyOverlayOpen()) return; // let panels use the keyboard normally

    if (KeyBinding.matches(event, state.tapKey)) {
      // Leave shortcuts like Ctrl+R / Cmd+Q alone (unless the tap key IS a modifier).
      const isShortcut = (event.ctrlKey || event.metaKey || event.altKey) && !KeyBinding.isModifier(keyId);
      if (isShortcut) return;

      event.preventDefault(); // stop Space from scrolling or pressing a focused button
      if (!event.repeat) countTap(null); // holding the key down counts once
      return;
    }

    if (keyId === 'Backspace') {
      event.preventDefault();
      if (!event.repeat) undoTap();
    }
  }

  /** Stops the tap key's "key up" from activating a focused button (e.g. Space). */
  function handleKeyUp(event) {
    if (!isAnyOverlayOpen() && KeyBinding.matches(event, state.tapKey)) event.preventDefault();
  }


  /* ================================================================== */
  /* 8. PLATFORM EXTRAS                                                  */
  /* ================================================================== */

  /** Android hardware back button: close a panel first, otherwise exit the app. */
  function setupAndroidBackButton() {
    const capacitor = window.Capacitor;
    const NativeApp = capacitor?.Plugins?.App;
    if (!NativeApp || !capacitor.isNativePlatform?.()) return;

    NativeApp.addListener('backButton', () => {
      if (isAnyOverlayOpen()) closeTopOverlay();
      else NativeApp.exitApp();
    });
  }

  /** Lets the website version work offline and be installed (PWA). */
  function registerOfflineSupport() {
    const isWebsite = location.protocol === 'https:' || location.hostname === 'localhost';
    const isNativeApp = window.Capacitor?.isNativePlatform?.();
    if ('serviceWorker' in navigator && isWebsite && !isNativeApp) {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    }
  }

  init();
})();
