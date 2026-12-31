(function (root) {
  'use strict';

  var constants =
    typeof module !== 'undefined' && module.exports
      ? require('./constants.js')
      : root.GreenfieldKit.constants;

  function urlContainsPersonalKeys(urlString) {
    try {
      var parsed = new URL(urlString, 'https://example.invalid');
      var searchKeys = Array.from(parsed.searchParams.keys()).map(function (k) {
        return k.toLowerCase();
      });
      var hash = parsed.hash.toLowerCase();

      return constants.PERSONAL_DATA_KEYS.some(function (key) {
        var lower = key.toLowerCase();
        return (
          searchKeys.some(function (k) {
            return k === lower || k.indexOf(lower) !== -1;
          }) || hash.indexOf(lower + '=') !== -1
        );
      });
    } catch (err) {
      return false;
    }
  }

  function textContainsPersonalData(text, knownValues) {
    if (!text) return false;
    if (/[^\s@]+@[^\s@]+\.[^\s@]{2,}/.test(text)) return true;
    if (/(?:\+?\d[\d\s\-()]{6,}\d)/.test(text)) return true;

    var lowered = text.toLowerCase();
    return (Array.isArray(knownValues) ? knownValues : [])
      .map(function (v) {
        return String(v || '').trim().toLowerCase();
      })
      .filter(function (v) {
        return v.length >= 2;
      })
      .some(function (v) {
        return lowered.indexOf(v) !== -1;
      });
  }

  function createSafeReferenceId() {
    return 'GF-DEMO-' + Math.floor(1000 + Math.random() * 9000);
  }

  var api = {
    urlContainsPersonalKeys: urlContainsPersonalKeys,
    textContainsPersonalData: textContainsPersonalData,
    createSafeReferenceId: createSafeReferenceId,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.GreenfieldKit = root.GreenfieldKit || {};
    root.GreenfieldKit.safeHandling = api;
  }
})(typeof window !== 'undefined' ? window : null);
