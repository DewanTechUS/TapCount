/**
 * keybinding.js — Which keyboard / input-device key counts as a tap.
 *
 * We store the *physical* key code (event.code, e.g. "Space", "KeyK", "PageDown").
 * Foot pedals, presenter clickers, macro pads and gamepad-to-key adapters all
 * send normal key events, so they work too. Default is Space.
 */
const KeyBinding = (() => {
  'use strict';

  const DEFAULT_KEY = 'Space';

  /** Escape is reserved: it cancels key-capture and closes panels. */
  const RESERVED_KEYS = ['Escape'];

  const MODIFIER_KEYS = ['ShiftLeft', 'ShiftRight', 'ControlLeft', 'ControlRight', 'AltLeft', 'AltRight', 'MetaLeft', 'MetaRight'];

  /** Nice display names for keys whose code isn't self-explanatory. */
  const FRIENDLY_NAMES = {
    Space: 'Space',
    Enter: 'Enter',
    NumpadEnter: 'Num Enter',
    ArrowUp: '↑',
    ArrowDown: '↓',
    ArrowLeft: '←',
    ArrowRight: '→',
    PageUp: 'Page Up',
    PageDown: 'Page Down',
    Backquote: '`',
    Minus: '-',
    Equal: '=',
    BracketLeft: '[',
    BracketRight: ']',
    Backslash: '\\',
    Semicolon: ';',
    Quote: "'",
    Comma: ',',
    Period: '.',
    Slash: '/',
    MediaPlayPause: 'Play/Pause',
    AudioVolumeUp: 'Volume +',
    AudioVolumeDown: 'Volume −',
  };

  /** The id we store for a key event. Some odd devices leave event.code empty. */
  function idFromEvent(event) {
    return event.code || event.key;
  }

  /** Does this key event match the saved tap key? */
  function matches(event, keyId) {
    return idFromEvent(event) === keyId;
  }

  function isReserved(keyId) {
    return RESERVED_KEYS.includes(keyId);
  }

  function isModifier(keyId) {
    return MODIFIER_KEYS.includes(keyId);
  }

  /** Turns a key id into a short human label: "KeyA" → "A", "Digit5" → "5". */
  function label(keyId) {
    if (!keyId) return '—';
    if (FRIENDLY_NAMES[keyId]) return FRIENDLY_NAMES[keyId];

    const letter = keyId.match(/^Key([A-Z])$/);
    if (letter) return letter[1];

    const digit = keyId.match(/^Digit(\d)$/);
    if (digit) return digit[1];

    const numpad = keyId.match(/^Numpad(.+)$/);
    if (numpad) return `Num ${numpad[1]}`;

    // "ShiftLeft" → "Shift Left", "MediaTrackNext" → "Media Track Next"
    return keyId.replace(/([a-z])([A-Z])/g, '$1 $2');
  }

  return { DEFAULT_KEY, idFromEvent, matches, isReserved, isModifier, label };
})();
