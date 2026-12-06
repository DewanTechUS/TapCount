/**
 * haptics.js — Short vibration on each tap.
 *
 * - Android / iOS app (Capacitor): uses the native Haptics plugin (real taptic feel on iPhone).
 * - Android browser: uses navigator.vibrate().
 * - Desktop / iPhone Safari: no vibration hardware/API, so it quietly does nothing.
 */
const HapticFeedback = (() => {
  'use strict';

  /** Returns the native Capacitor Haptics plugin if running as a phone app. */
  function getNativeHaptics() {
    return window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins?.Haptics : null;
  }

  /** True when this device can actually vibrate. */
  function isSupported() {
    if (getNativeHaptics()) return true;
    const hasVibrateApi = typeof navigator.vibrate === 'function';
    const isTouchDevice = window.matchMedia('(pointer: coarse)').matches;
    return hasVibrateApi && isTouchDevice;
  }

  /** One short, light buzz — used for every tap. */
  function tap() {
    const nativeHaptics = getNativeHaptics();
    if (nativeHaptics) {
      nativeHaptics.impact({ style: 'LIGHT' }).catch(() => {});
    } else if (typeof navigator.vibrate === 'function') {
      navigator.vibrate(15);
    }
  }

  /** A stronger double buzz — used when the counter is reset. */
  function warning() {
    const nativeHaptics = getNativeHaptics();
    if (nativeHaptics) {
      nativeHaptics.notification({ type: 'WARNING' }).catch(() => {});
    } else if (typeof navigator.vibrate === 'function') {
      navigator.vibrate([30, 60, 30]);
    }
  }

  return { isSupported, tap, warning };
})();
