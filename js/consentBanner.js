/**
 * Reused Consent Banner Kit — Version 2 (analytics choice only).
 *
 * Kept strictly separate from the admissions child-data consent step inside
 * the form. Stores only a non-identifying preference value.
 *
 * Improvements made from Version 1 notes:
 * 1. Equal visual weight for "Accept analytics" and "Decline analytics".
 * 2. Persistent reopen/withdrawal flow (footer trigger) plus Escape handling
 *    and focus return to the trigger button.
 * 3. Default-off gating: analytics stays off unless actively accepted.
 */
(function (root) {
  'use strict';

  var constants =
    typeof module !== 'undefined' && module.exports
      ? require('./constants.js')
      : root.GreenfieldKit.constants;

  var BANNER_STORAGE_KEY = 'greenfield_analytics_choice_v2';

  function getDefaultStorage() {
    try {
      return typeof window !== 'undefined' ? window.localStorage : null;
    } catch (err) {
      return null;
    }
  }

  function loadAnalyticsPreference(storage) {
    var store = storage === undefined ? getDefaultStorage() : storage;
    if (!store) return null;
    try {
      var raw = store.getItem(BANNER_STORAGE_KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      if (
        (parsed.choice === 'accepted' || parsed.choice === 'declined') &&
        parsed.version === constants.CONSENT_BANNER_VERSION
      ) {
        return {
          choice: parsed.choice,
          version: parsed.version,
          updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : '',
        };
      }
      return null;
    } catch (err) {
      return null;
    }
  }

  function saveAnalyticsPreference(choice, storage) {
    var store = storage === undefined ? getDefaultStorage() : storage;
    var record = {
      choice: choice,
      version: constants.CONSENT_BANNER_VERSION,
      updatedAt: new Date().toISOString(),
    };

    if (store) {
      try {
        store.setItem(BANNER_STORAGE_KEY, JSON.stringify(record));
      } catch (err) {
        // Ignore storage quota or privacy-mode blocks
      }
    }

    return record;
  }

  function clearAnalyticsPreference(storage) {
    var store = storage === undefined ? getDefaultStorage() : storage;
    if (!store) return;
    try {
      store.removeItem(BANNER_STORAGE_KEY);
    } catch (err) {
      // Ignore storage access errors
    }
  }

  function shouldRunAnalytics(choice) {
    return choice === 'accepted';
  }

  var api = {
    BANNER_STORAGE_KEY: BANNER_STORAGE_KEY,
    loadAnalyticsPreference: loadAnalyticsPreference,
    saveAnalyticsPreference: saveAnalyticsPreference,
    clearAnalyticsPreference: clearAnalyticsPreference,
    shouldRunAnalytics: shouldRunAnalytics,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.GreenfieldKit = root.GreenfieldKit || {};
    root.GreenfieldKit.consentBanner = api;
  }
})(typeof window !== 'undefined' ? window : null);
