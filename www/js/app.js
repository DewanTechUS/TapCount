/**
 * app.js — The main controller. Connects the screen to the helper modules:
 *
 *   AppStorage      (storage.js)    remembers count, settings and history
 *   ThemeManager    (themes.js)     the 10 themes
 *   SoundLibrary    (sounds.js)     the 50 tap sounds
 *   HapticFeedback  (haptics.js)    vibration
 *   KeyBinding      (keybinding.js) the keyboard / input-device tap key
 *   CountHistory    (history.js)    saved counts, backup and restore
 *
 * Sections below:
 *   1. Setup          2. Counting        3. Drawing the screen
 *   4. History        5. Settings        6. Tap key
 *   7. Panels, dialog & toast            8. Input events
 *   9. Platform extras (Android back button, offline mode)
 */
(() => {
  'use strict';

  const APP_VERSION = '1.0.0';

  /** Every element the app talks to, looked up once. */
  const el = {
    // Main screen
    tapArea:            document.getElementById('tapArea'),
    tapButton:          document.getElementById('tapButton'),
    countValue:         document.getElementById('countValue'),
    countLabel:         document.getElementById('countLabel'),
    hintKey:            document.getElementById('hintKey'),
    undoButton:         document.getElementById('undoButton'),
    saveButton:         document.getElementById('saveButton'),
    resetButton:        document.getElementById('resetButton'),
    soundToggle:        document.getElementById('soundToggle'),
    vibrationToggle:    document.getElementById('vibrationToggle'),
    historyButton:      document.getElementById('historyButton'),
    settingsButton:     document.getElementById('settingsButton'),

    // History panel
    historyOverlay:     document.getElementById('historyOverlay'),
    closeHistory:       document.getElementById('closeHistory'),
    historySummary:     document.getElementById('historySummary'),
    historyList:        document.getElementById('historyList'),
    historyEmpty:       document.getElementById('historyEmpty'),
    clearHistoryButton: document.getElementById('clearHistoryButton'),
    backupButton:       document.getElementById('backupButton'),
    restoreButton:      document.getElementById('restoreButton'),
    restoreInput:       document.getElementById('restoreInput'),
    csvButton:          document.getElementById('csvButton'),

    // Settings panel
    settingsOverlay:    document.getElementById('settingsOverlay'),
    closeSettings:      document.getElementById('closeSettings'),
    soundSwitch:        document.getElementById('soundSwitch'),
    volumeSlider:       document.getElementById('volumeSlider'),
    vibrationSwitch:    document.getElementById('vibrationSwitch'),
    vibrationNote:      document.getElementById('vibrationNote'),
    soundList:          document.getElementById('soundList'),
    currentSoundName:   document.getElementById('currentSoundName'),
    themeGrid:          document.getElementById('themeGrid'),
    keyButton:          document.getElementById('keyButton'),
    keyLabel:           document.getElementById('keyLabel'),
    keyResetButton:     document.getElementById('keyResetButton'),
    appVersion:         document.getElementById('appVersion'),

    // Dialog + toast
    dialogOverlay:      document.getElementById('dialogOverlay'),
    dialog:             document.getElementById('dialog'),
    dialogTitle:        document.getElementById('dialogTitle'),
    dialogMessage:      document.getElementById('dialogMessage'),
    dialogInput:        document.getElementById('dialogInput'),
    dialogActions:      document.getElementById('dialogActions'),
    toast:              document.getElementById('toast'),
  };

  /** The single source of truth: current count + all settings. */
  const state = AppStorage.load();

  /** True while waiting for the user to press their new tap key. */
  let isCapturingKey = false;

  /** Element focused before a panel opened (focus returns there on close). */
  const focusBeforeOverlay = new Map();

  /** Resolves the open dialog's promise (see showDialog). */
  let resolveDialog = null;

  /** Fingers / keys currently holding the big button down (pointer ids, or 'key'). */
  const activePresses = new Set();

  /** When the button last went down, and the timer that lifts it back up. */
  let pressStartedAt = 0;
  let releaseTimer = null;

  /** Shortest time the button stays visibly down, so even very fast taps are seen. */
  const MIN_PRESS_MS = 110;

  let toastTimer = null;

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

  /** Fixes any saved value that no longer makes sense (e.g. a removed sound or theme). */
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

  /** Adds one tap. */
  function countTap() {
    state.count += 1;
    saveState();
    renderCount();
    playTapFeedback();
    animateTap();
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

  /** Asks for an optional name, then saves the current count to history. */
  async function saveCurrentCount() {
    if (state.count === 0) {
      showToast('Nothing to save yet. Tap to start counting.');
      return;
    }
    const result = await showDialog({
      title: 'Save to history',
      message: `Save ${formatTaps(state.count)}?`,
      input: { placeholder: 'Name (optional), e.g. Push-ups' },
      buttons: [
        { label: 'Cancel', value: null },
        { label: 'Save', value: 'save', style: 'btn-save', primary: true },
      ],
    });
    if (result?.value !== 'save') return;

    CountHistory.add(state.count, result.text);
    showToast('Saved to history ✓');
    renderHistory();
  }

  /** Asks before resetting, and offers to save the count to history first. */
  async function askToReset() {
    if (state.count === 0) return;
    const result = await showDialog({
      title: 'Reset counter?',
      message: `Your count of ${state.count.toLocaleString()} will go back to 0.`,
      input: { placeholder: 'Name for history (optional)' },
      buttons: [
        { label: 'Cancel', value: null },
        { label: 'Reset', value: 'reset', style: 'btn-danger' },
        { label: 'Save & reset', value: 'save', style: 'btn-save', primary: true },
      ],
    });
    if (!result?.value) return;

    if (result.value === 'save') {
      CountHistory.add(state.count, result.text);
      showToast('Saved to history ✓');
      renderHistory();
    }
    resetCount();
  }

  /** "1 tap" / "1,234 taps" */
  function formatTaps(count) {
    return `${count.toLocaleString()} ${count === 1 ? 'tap' : 'taps'}`;
  }


  /* ================================================================== */
  /* 3. DRAWING THE SCREEN                                               */
  /* ================================================================== */

  /** Updates the big number, "tap/taps" label and the bottom buttons. */
  function renderCount() {
    const text = state.count.toLocaleString();
    el.countValue.textContent = text;
    el.countValue.dataset.size = fontSizeForDigits(text.length);
    el.countLabel.textContent = state.count === 1 ? 'tap' : 'taps';
    el.undoButton.disabled = state.count === 0;
    el.saveButton.disabled = state.count === 0;
    el.resetButton.disabled = state.count === 0;
  }

  /** Big numbers get a smaller font so they always fit inside the button. */
  function fontSizeForDigits(length) {
    if (length <= 3) return 'xl';
    if (length <= 5) return 'lg';
    if (length <= 7) return 'md';
    return 'sm';
  }

  /**
   * Pushes the big 3D button down (it stays down while a finger or key is held).
   * @param {number|string} pressId  the pointer id, or 'key' for the keyboard
   */
  function pressButton(pressId) {
    activePresses.add(pressId);
    clearTimeout(releaseTimer);
    pressStartedAt = performance.now();
    el.tapButton.classList.add('is-pressed');
  }

  /** Lets the button come back up once nothing holds it (after MIN_PRESS_MS at least). */
  function releaseButton(pressId) {
    activePresses.delete(pressId);
    if (activePresses.size > 0) return;
    const remaining = Math.max(0, MIN_PRESS_MS - (performance.now() - pressStartedAt));
    clearTimeout(releaseTimer);
    releaseTimer = setTimeout(() => {
      if (activePresses.size === 0) el.tapButton.classList.remove('is-pressed');
    }, remaining);
  }

  /** Lifts the button immediately (e.g. the window lost focus while a key was held). */
  function releaseAllPresses() {
    activePresses.clear();
    clearTimeout(releaseTimer);
    el.tapButton.classList.remove('is-pressed');
  }

  /** Tap feedback on top of the button press: number bump, outward ring, floating "+1". */
  function animateTap() {
    if (prefersReducedMotion.matches) return;

    el.countValue.animate?.(
      [{ transform: 'scale(1)' }, { transform: 'scale(1.08)' }, { transform: 'scale(1)' }],
      { duration: 180, easing: 'ease-out' },
    );

    addTemporaryElement('tap-pulse', '', 600);
    addTemporaryElement('tap-plus', '+1', 750);
  }

  /** Adds a short-lived decoration to the tap area and removes it after `lifetimeMs`. */
  function addTemporaryElement(className, text, lifetimeMs) {
    const element = document.createElement('span');
    element.className = className;
    element.textContent = text;
    element.setAttribute('aria-hidden', 'true');
    el.tapArea.appendChild(element);
    setTimeout(() => element.remove(), lifetimeMs);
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
  /* 4. HISTORY                                                          */
  /* ================================================================== */

  /** Redraws the history list and its summary line. */
  function renderHistory() {
    const entries = CountHistory.list();
    const { entries: savedCount, taps } = CountHistory.totals();

    el.historySummary.textContent = savedCount
      ? `${savedCount.toLocaleString()} saved · ${taps.toLocaleString()} taps total`
      : 'Nothing saved yet';
    el.historyEmpty.hidden = savedCount > 0;
    el.clearHistoryButton.hidden = savedCount === 0;

    const fragment = document.createDocumentFragment();
    for (const entry of entries) fragment.appendChild(createHistoryItem(entry));
    el.historyList.replaceChildren(fragment);
  }

  /** One row in the history list: name + date on the left, count + delete on the right. */
  function createHistoryItem(entry) {
    const item = document.createElement('li');
    item.className = 'history-item';

    const info = document.createElement('div');
    info.className = 'history-info';
    const name = document.createElement('span');
    name.className = 'history-name';
    name.textContent = entry.label || 'Untitled count';  // textContent = safe for imported text
    const date = document.createElement('span');
    date.className = 'history-date';
    date.textContent = new Date(entry.savedAt).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
    info.append(name, date);

    const count = document.createElement('span');
    count.className = 'history-count';
    count.textContent = entry.count.toLocaleString();

    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'icon-btn icon-btn-small';
    remove.dataset.deleteId = entry.id;
    remove.setAttribute('aria-label', `Delete ${entry.label || 'count'} (${entry.count})`);
    remove.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" fill="none"/></svg>';

    item.append(info, count, remove);
    return item;
  }

  function deleteHistoryEntry(id) {
    CountHistory.remove(id);
    renderHistory();
    showToast('Deleted');
  }

  async function clearHistory() {
    const { entries: savedCount } = CountHistory.totals();
    const result = await showDialog({
      title: 'Clear all history?',
      message: `This deletes ${savedCount.toLocaleString()} saved ${savedCount === 1 ? 'count' : 'counts'} from this device. Back up first if you want to keep them.`,
      buttons: [
        { label: 'Cancel', value: null },
        { label: 'Clear all', value: 'clear', style: 'btn-danger', primary: true },
      ],
    });
    if (result?.value !== 'clear') return;
    CountHistory.clear();
    renderHistory();
    showToast('History cleared');
  }

  /** Back up (JSON) or export (CSV), then tell the user what happened. */
  async function exportHistory(kind) {
    if (CountHistory.totals().entries === 0) {
      showToast('Nothing to back up yet.');
      return;
    }
    try {
      const outcome = kind === 'csv' ? await CountHistory.exportCsv() : await CountHistory.backup();
      const messages = { shared: 'Ready, choose where to keep it ✓', saved: 'Saved ✓', downloaded: 'Downloaded ✓' };
      if (messages[outcome]) showToast(messages[outcome]);
    } catch (error) {
      showToast('Could not create the file. Please try again.');
    }
  }

  /** Reads the file the user picked and merges it into the history. */
  async function restoreFromFile(file) {
    if (!file) return;
    try {
      const added = CountHistory.importBackup(await file.text());
      renderHistory();
      showToast(added ? `Restored ${added} ${added === 1 ? 'count' : 'counts'} ✓` : 'Everything in that backup is already here.');
    } catch (error) {
      showToast(error.message || 'Could not read that file.');
    }
  }


  /* ================================================================== */
  /* 5. SETTINGS                                                         */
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

  /** Creates the 10 theme preview buttons (each shows its three accent colors). */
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
      swatch.style.setProperty('--swatch-1', theme.accent);
      swatch.style.setProperty('--swatch-2', theme.accent2);
      swatch.style.setProperty('--swatch-3', theme.accent3);
      swatch.innerHTML = '<span class="swatch-dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="swatch-name"></span>';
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
  /* 6. TAP KEY (keyboard / input device)                                */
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
  /* 7. PANELS, DIALOG & TOAST                                           */
  /* ================================================================== */

  function openOverlay(overlay) {
    focusBeforeOverlay.set(overlay, document.activeElement);
    overlay.hidden = false;
    // Focus a safe element (the panel itself) so a stray Space press changes nothing.
    overlay.querySelector('[data-autofocus]')?.focus({ preventScroll: true });
  }

  function closeOverlay(overlay) {
    if (overlay.hidden) return;
    if (isCapturingKey) stopKeyCapture();
    overlay.hidden = true;
    if (overlay === el.dialogOverlay) finishDialog(null);
    focusBeforeOverlay.get(overlay)?.focus?.({ preventScroll: true });
  }

  /** Overlays from top-most to bottom-most. */
  function overlaysTopFirst() {
    return [el.dialogOverlay, el.historyOverlay, el.settingsOverlay];
  }

  function isAnyOverlayOpen() {
    return overlaysTopFirst().some((overlay) => !overlay.hidden);
  }

  /** Closes whichever panel is on top (dialog first, then history/settings). */
  function closeTopOverlay() {
    const top = overlaysTopFirst().find((overlay) => !overlay.hidden);
    if (top) closeOverlay(top);
  }

  function openHistory() {
    renderHistory();
    openOverlay(el.historyOverlay);
  }

  /**
   * Shows the shared dialog and waits for the user's choice.
   * @param {object} options
   *   title, message  — text to show
   *   input           — optional { placeholder } to ask for a short name
   *   buttons         — [{ label, value, style?, primary? }] (primary = what Enter does)
   * @returns {Promise<{value:any, text:string}|null>} null if cancelled
   */
  function showDialog({ title, message, input, buttons }) {
    if (resolveDialog) finishDialog(null); // only one dialog at a time

    el.dialogTitle.textContent = title;
    el.dialogMessage.textContent = message;
    el.dialogInput.hidden = !input;
    el.dialogInput.value = '';
    el.dialogInput.placeholder = input?.placeholder || '';

    el.dialogActions.replaceChildren(...buttons.map((button) => {
      const element = document.createElement('button');
      element.type = button.primary ? 'submit' : 'button';
      element.className = `btn ${button.style || ''}`.trim();
      element.textContent = button.label;
      element.addEventListener('click', (event) => {
        event.preventDefault();
        closeDialogWith(button.value);
      });
      return element;
    }));

    const primary = buttons.find((button) => button.primary);
    el.dialog.onsubmit = (event) => {
      event.preventDefault();
      closeDialogWith(primary ? primary.value : null);
    };

    return new Promise((resolve) => {
      resolveDialog = resolve;
      focusBeforeOverlay.set(el.dialogOverlay, document.activeElement);
      el.dialogOverlay.hidden = false;
      // With a name field, focus it; otherwise focus the safe first button ("Cancel").
      (input ? el.dialogInput : el.dialogActions.querySelector('button'))?.focus({ preventScroll: true });
    });
  }

  function closeDialogWith(value) {
    const text = el.dialogInput.value;
    finishDialog(value === null ? null : { value, text });
    closeOverlay(el.dialogOverlay);
  }

  function finishDialog(result) {
    const resolve = resolveDialog;
    resolveDialog = null;
    resolve?.(result);
  }

  /** Shows a short message at the bottom of the screen for ~2.5 seconds. */
  function showToast(message) {
    el.toast.textContent = message;
    el.toast.hidden = false;
    el.toast.classList.remove('is-visible');
    void el.toast.offsetWidth; // restart the CSS animation
    el.toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.toast.hidden = true; }, 2600);
  }


  /* ================================================================== */
  /* 8. INPUT EVENTS                                                     */
  /* ================================================================== */

  function bindEvents() {
    // Tapping / clicking the big area. pointerdown fires instantly (no 300ms delay).
    el.tapArea.addEventListener('pointerdown', (event) => {
      const isSecondaryMouseButton = event.pointerType === 'mouse' && event.button !== 0;
      if (isSecondaryMouseButton) return;
      pressButton(event.pointerId);
      countTap();
    });
    // Lift the button when the finger/mouse is released anywhere (it may slide off the area).
    window.addEventListener('pointerup', (event) => releaseButton(event.pointerId));
    window.addEventListener('pointercancel', (event) => releaseButton(event.pointerId));
    window.addEventListener('blur', releaseAllPresses);
    el.tapArea.addEventListener('contextmenu', (event) => event.preventDefault());

    // iPhone needs a completed touch before it allows audio.
    document.addEventListener('touchend', SoundLibrary.unlock, { passive: true });
    document.addEventListener('click', SoundLibrary.unlock);

    // Bottom bar + top bar
    el.undoButton.addEventListener('click', undoTap);
    el.saveButton.addEventListener('click', saveCurrentCount);
    el.resetButton.addEventListener('click', askToReset);
    el.soundToggle.addEventListener('click', () => setSoundOn(!state.soundOn));
    el.vibrationToggle.addEventListener('click', () => setVibrationOn(!state.vibrationOn));
    el.historyButton.addEventListener('click', openHistory);
    el.settingsButton.addEventListener('click', () => openOverlay(el.settingsOverlay));

    // History panel
    el.closeHistory.addEventListener('click', () => closeOverlay(el.historyOverlay));
    el.historyList.addEventListener('click', (event) => {
      const button = event.target.closest('[data-delete-id]');
      if (button) deleteHistoryEntry(button.dataset.deleteId);
    });
    el.clearHistoryButton.addEventListener('click', clearHistory);
    el.backupButton.addEventListener('click', () => exportHistory('json'));
    el.csvButton.addEventListener('click', () => exportHistory('csv'));
    el.restoreButton.addEventListener('click', () => el.restoreInput.click());
    el.restoreInput.addEventListener('change', async () => {
      await restoreFromFile(el.restoreInput.files[0]);
      el.restoreInput.value = ''; // allow picking the same file again
    });

    // Settings panel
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

    // Clicking the dark backdrop closes a panel
    for (const overlay of overlaysTopFirst()) {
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

    if (isAnyOverlayOpen()) return; // let panels and the name field use the keyboard normally

    if (KeyBinding.matches(event, state.tapKey)) {
      // Leave shortcuts like Ctrl+R / Cmd+Q alone (unless the tap key IS a modifier).
      const isShortcut = (event.ctrlKey || event.metaKey || event.altKey) && !KeyBinding.isModifier(keyId);
      if (isShortcut) return;

      event.preventDefault(); // stop Space from scrolling or pressing a focused button
      if (!event.repeat) { // holding the key down counts once
        pressButton('key');
        countTap();
      }
      return;
    }

    if (keyId === 'Backspace') {
      event.preventDefault();
      if (!event.repeat) undoTap();
    }
  }

  /** Stops the tap key's "key up" from activating a focused button (e.g. Space). */
  function handleKeyUp(event) {
    if (!KeyBinding.matches(event, state.tapKey)) return;
    releaseButton('key');
    if (!isAnyOverlayOpen()) event.preventDefault();
  }


  /* ================================================================== */
  /* 9. PLATFORM EXTRAS                                                  */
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
