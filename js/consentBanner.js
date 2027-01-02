// Consent Banner Kit v2 — separate from child-data form consent.
// Banner styles live in an internal <style> block in index.html (works without styles.css).
// Fails closed on broken storage, corrupted JSON, or changed banner version.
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
      } catch (err) {}
    }
    return record;
  }

  function clearAnalyticsPreference(storage) {
    var store = storage === undefined ? getDefaultStorage() : storage;
    if (!store) return;
    try {
      store.removeItem(BANNER_STORAGE_KEY);
    } catch (err) {}
  }

  function shouldRunAnalytics(choice) {
    return choice === 'accepted';
  }

  // Runs type="text/plain" analytics tags once after consent; never injects twice.
  function activateDeferredAnalyticsScripts(choice, doc) {
    if (!shouldRunAnalytics(choice) || !doc || typeof doc.querySelectorAll !== 'function') {
      return 0;
    }
    var nodes = doc.querySelectorAll('script[type="text/plain"][data-consent-category="analytics"]');
    var count = 0;

    for (var i = 0; i < nodes.length; i += 1) {
      var node = nodes[i];
      if (node.getAttribute('data-consent-activated') === 'true') continue;

      var script = doc.createElement('script');
      var src = node.getAttribute('src') || node.getAttribute('data-src');
      if (src) {
        script.src = src;
        script.async = true;
      } else {
        script.textContent = node.textContent || '';
      }
      script.setAttribute('data-consent-category', 'analytics');
      script.setAttribute('data-consent-activated', 'true');

      node.setAttribute('data-consent-activated', 'true');
      if (node.parentNode && typeof node.parentNode.appendChild === 'function') {
        node.parentNode.appendChild(script);
      }
      count += 1;
    }
    return count;
  }

  function needsReloadAfterWithdrawal(previousChoice, nextChoice, scriptsActivated) {
    return previousChoice === 'accepted' && nextChoice === 'declined' && Boolean(scriptsActivated);
  }

  // Escape never grants, implies, or persists consent.
  // It closes the banner only when the banner is dismissible (reopened preferences).
  function handleBannerEscape(bannerState) {
    if (!bannerState || !bannerState.bannerOpen) {
      return { handled: false, closeBanner: false, choiceChanged: false, shouldSave: false };
    }
    return {
      handled: true,
      closeBanner: Boolean(bannerState.isDismissible),
      choiceChanged: false,
      shouldSave: false,
    };
  }

  var api = {
    BANNER_STORAGE_KEY: BANNER_STORAGE_KEY,
    loadAnalyticsPreference: loadAnalyticsPreference,
    saveAnalyticsPreference: saveAnalyticsPreference,
    clearAnalyticsPreference: clearAnalyticsPreference,
    shouldRunAnalytics: shouldRunAnalytics,
    activateDeferredAnalyticsScripts: activateDeferredAnalyticsScripts,
    needsReloadAfterWithdrawal: needsReloadAfterWithdrawal,
    handleBannerEscape: handleBannerEscape,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.GreenfieldKit = root.GreenfieldKit || {};
    root.GreenfieldKit.consentBanner = api;
  }
})(typeof window !== 'undefined' ? window : null);
