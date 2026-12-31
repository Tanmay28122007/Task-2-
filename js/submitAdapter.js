/**
 * Configurable Submit Adapter (plain JavaScript).
 *
 * - Default mode is "dummy": sends ZERO network requests, writes nothing to
 *   the page URL, and prints NO personal data to the console.
 * - "endpoint" mode sends a POST request to a caller-configured URL using a
 *   minimized JSON payload containing only the single chosen contact method.
 */
(function (root) {
  'use strict';

  var constants =
    typeof module !== 'undefined' && module.exports
      ? require('./constants.js')
      : root.GreenfieldKit.constants;
  var safeHandling =
    typeof module !== 'undefined' && module.exports
      ? require('./safeHandling.js')
      : root.GreenfieldKit.safeHandling;

  function buildMinimizedPayload(data, lang) {
    var contactValue =
      data.contactMethod === 'email'
        ? String(data.contactEmail || '').trim()
        : String(data.contactPhone || '').trim();

    var trimmedMessage = String(data.message || '').trim();

    var payload = {
      childFirstName: String(data.childFirstName || '').trim(),
      classApplyingFor: data.classApplyingFor,
      academicYear: data.academicYear,
      parentName: String(data.parentName || '').trim(),
      contactMethod: data.contactMethod,
      contactValue: contactValue,
      preferredTime: data.preferredTime,
      language: lang,
      noticeVersion: constants.NOTICE_VERSION,
      confirmations: {
        isParentOrGuardian: Boolean(data.isParentOrGuardian),
        consentToContact: Boolean(data.consentToContact),
        consentToKeepEnquiry: Boolean(data.consentToKeepEnquiry),
      },
      submittedAtIso: new Date().toISOString(),
    };

    if (trimmedMessage) {
      payload.message = trimmedMessage;
    }

    return payload;
  }

  function createSubmitAdapter(config) {
    var opts = config || { mode: 'dummy' };
    var mode = opts.mode || 'dummy';

    return async function submitEnquiry(data, lang) {
      // Defense in depth: block submission if any confirmation is unticked
      if (
        !data.isParentOrGuardian ||
        !data.consentToContact ||
        !data.consentToKeepEnquiry
      ) {
        return {
          ok: false,
          mode: mode,
          referenceId: '',
          networkCalled: false,
          error: 'CONSENT_INCOMPLETE',
        };
      }

      var payload = buildMinimizedPayload(data, lang);

      if (mode === 'dummy') {
        return {
          ok: true,
          mode: 'dummy',
          referenceId: safeHandling.createSafeReferenceId(),
          networkCalled: false,
        };
      }

      if (!opts.endpointUrl) {
        return {
          ok: false,
          mode: 'endpoint',
          referenceId: '',
          networkCalled: false,
          error: 'ENDPOINT_NOT_CONFIGURED',
        };
      }

      var fetchFn = opts.fetchImpl || globalThis.fetch;
      if (typeof fetchFn !== 'function') {
        return {
          ok: false,
          mode: 'endpoint',
          referenceId: '',
          networkCalled: false,
          error: 'FETCH_UNAVAILABLE',
        };
      }

      try {
        var response = await fetchFn(opts.endpointUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        if (!response.ok) {
          return {
            ok: false,
            mode: 'endpoint',
            referenceId: '',
            networkCalled: true,
            error: 'HTTP_' + response.status,
          };
        }

        return {
          ok: true,
          mode: 'endpoint',
          referenceId: safeHandling.createSafeReferenceId(),
          networkCalled: true,
        };
      } catch (err) {
        return {
          ok: false,
          mode: 'endpoint',
          referenceId: '',
          networkCalled: true,
          error: 'NETWORK_ERROR',
        };
      }
    };
  }

  var api = {
    buildMinimizedPayload: buildMinimizedPayload,
    createSubmitAdapter: createSubmitAdapter,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.GreenfieldKit = root.GreenfieldKit || {};
    root.GreenfieldKit.submitAdapter = api;
  }
})(typeof window !== 'undefined' ? window : null);
