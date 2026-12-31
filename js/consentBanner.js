/**
 * Reused Consent Banner Kit — Version 2 (analytics choice only).
 *
 * Kept strictly separate from the admissions child-data consent step inside
 * the form. Stores only a non-identifying preference value.
 *
 * Carried over from Version 1:
 * - Fails closed: broken storage, corrupted JSON, or a changed banner version
 *   resets the choice to "unset" (asks again) and keeps optional analytics off.
 * - Blocked scripts stay as plain text (`type="text/plain"`) until consent and
 *   are marked after activation so they are never injected twice.
 *
 * Improvements made from Version 1 notes:
 * 1. Styles bundled directly inside styles.css (fixes "styles not bundled"):
 *    no separate stylesheet import to forget or fall out of sync.
 * 2. Honest handling of already-running scripts on withdrawal (addresses
 *    "scripts that already ran cannot be stopped"): saves "declined", blocks
 *    any further script activation, and signals when a page refresh is needed
 *    to stop a script that had already executed in the current session.
 * 3. Equal visual weight for "Accept analytics" and "Decline analytics", plus
 *    a persistent footer reopen button, Escape handling, and focus return.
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
        parsed &&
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
      // Fail closed on corrupted JSON or storage read errors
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

  /**
   * Activates deferred <script type="text/plain" data-consent-category="analytics">
   * blocks only after active acceptance, and marks each node so it is never
   * injected twice. Returns the number of scripts newly activated.
   */
  function activateDeferredAnalyticsScripts(choice, doc) {
    if (!shouldRunAnalytics(choice) || !doc || typeof doc.querySelectorAll !== 'function') {
      return 0;
    }

    var nodes = doc.querySelectorAll(
      'script[type="text/plain"][data-consent-category="analytics"]'
    );
    var activatedCount = 0;

    for (var i = 0; i < nodes.length; i += 1) {
      var node = nodes[i];
      if (node.getAttribute('data-consent-activated') === 'true') {
        continue;
      }

      var liveScript = doc.createElement('script');
      var src = node.getAttribute('src') || node.getAttribute('data-src');
      if (src) {
        liveScript.src = src;
        liveScript.async = true;
      } else {
        liveScript.textContent = node.textContent || '';
      }
      liveScript.setAttribute('data-consent-category', 'analytics');
      liveScript.setAttribute('data-consent-activated', 'true');

      node.setAttribute('data-consent-activated', 'true');
      if (node.parentNode && typeof node.parentNode.appendChild === 'function') {
        node.parentNode.appendChild(liveScript);
      }
      activatedCount += 1;
    }

    return activatedCount;
  }

  /**
   * Because a browser cannot unload JavaScript that has already started running,
   * report clearly when withdrawing consent after analytics scripts were active
   * in this page session so the UI can recommend a page refresh.
   */
  function needsReloadAfterWithdrawal(previousChoice, nextChoice, scriptsActivatedInSession) {
    return (
      previousChoice === 'accepted' &&
      nextChoice === 'declined' &&
      Boolean(scriptsActivatedInSession)
    );
  }

  var api = {
    BANNER_STORAGE_KEY: BANNER_STORAGE_KEY,
    loadAnalyticsPreference: loadAnalyticsPreference,
    saveAnalyticsPreference: saveAnalyticsPreference,
    clearAnalyticsPreference: clearAnalyticsPreference,
    shouldRunAnalytics: shouldRunAnalytics,
    activateDeferredAnalyticsScripts: activateDeferredAnalyticsScripts,
    needsReloadAfterWithdrawal: needsReloadAfterWithdrawal,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.GreenfieldKit = root.GreenfieldKit || {};
    root.GreenfieldKit.consentBanner = api;
  }
})(typeof window !== 'undefined' ? window : null);
