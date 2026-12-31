const assert = require('node:assert/strict');
const { describe, it } = require('node:test');

const {
  EXCLUDED_FIELDS_LIST,
  MESSAGE_MAX_LENGTH,
  NOTICE_VERSION,
  createInitialFormData,
} = require('../js/constants.js');
const {
  BANNER_STORAGE_KEY,
  activateDeferredAnalyticsScripts,
  clearAnalyticsPreference,
  loadAnalyticsPreference,
  needsReloadAfterWithdrawal,
  saveAnalyticsPreference,
  shouldRunAnalytics,
} = require('../js/consentBanner.js');
const { TRANSLATIONS } = require('../js/i18n.js');
const {
  textContainsPersonalData,
  urlContainsPersonalKeys,
} = require('../js/safeHandling.js');
const {
  buildMinimizedPayload,
  createSubmitAdapter,
} = require('../js/submitAdapter.js');
const {
  FIELD_ELEMENT_IDS,
  canAdvanceStep,
  getPreviousStep,
  isValidEmail,
  isValidPhone,
  translateErrors,
  validateAllSteps,
  validateStep,
} = require('../js/validation.js');

function makeValidFictionalData(overrides) {
  return Object.assign(
    createInitialFormData(),
    {
      childFirstName: 'Aarav',
      classApplyingFor: 'class-4',
      academicYear: '2027-28',
      parentName: 'Meera Sharma',
      contactMethod: 'email',
      contactEmail: 'meera.sharma@example.com',
      contactPhone: '',
      preferredTime: 'morning',
      message: 'Could you share details about transport routes?',
      isParentOrGuardian: true,
      consentToContact: true,
      consentToKeepEnquiry: true,
    },
    overrides || {}
  );
}

function createMemoryStorage() {
  const map = new Map();
  return {
    getItem(key) {
      return map.has(key) ? map.get(key) : null;
    },
    setItem(key, value) {
      map.set(key, value);
    },
    removeItem(key) {
      map.delete(key);
    },
  };
}

describe('Greenfield Admissions Enquiry Kit — automated tests', () => {
  it('1. Step 1 validation blocks empty required fields and returns mapped field IDs', () => {
    const errors = validateStep(1, createInitialFormData(), 'en');
    assert.equal(errors.length, 3);
    assert.deepEqual(
      errors.map((e) => e.field),
      ['childFirstName', 'classApplyingFor', 'academicYear']
    );
    for (const err of errors) {
      assert.ok(FIELD_ELEMENT_IDS[err.field].startsWith('field-'));
    }
  });

  it('2. Step moves forward only when the current step is valid and moves back cleanly', () => {
    const empty = createInitialFormData();
    const blocked = canAdvanceStep(1, empty, 'en');
    assert.equal(blocked.allowed, false);
    assert.equal(blocked.nextStep, 1);
    assert.equal(blocked.errors.length, 3);

    const valid = makeValidFictionalData();
    const step1To2 = canAdvanceStep(1, valid, 'en');
    assert.equal(step1To2.allowed, true);
    assert.equal(step1To2.nextStep, 2);

    const step2To3 = canAdvanceStep(2, valid, 'en');
    assert.equal(step2To3.allowed, true);
    assert.equal(step2To3.nextStep, 3);

    assert.equal(getPreviousStep(3), 2);
    assert.equal(getPreviousStep(2), 1);
    assert.equal(getPreviousStep(1), 1);
  });

  it('3. Step 1 passes with valid fictional child details in both EN and HI', () => {
    const data = makeValidFictionalData();
    assert.deepEqual(validateStep(1, data, 'en'), []);
    assert.deepEqual(validateStep(1, data, 'hi'), []);
  });

  it('4. Step 2 validates email when email is selected and ignores empty phone', () => {
    const badEmail = makeValidFictionalData({
      contactMethod: 'email',
      contactEmail: 'not-an-email',
    });
    const errors = validateStep(2, badEmail, 'en');
    assert.equal(errors.length, 1);
    assert.equal(errors[0].field, 'contactEmail');
    assert.equal(errors[0].code, 'emailInvalid');

    const goodEmail = makeValidFictionalData({
      contactMethod: 'email',
      contactEmail: 'parent@example.org',
      contactPhone: '',
    });
    assert.deepEqual(validateStep(2, goodEmail, 'en'), []);
  });

  it('5. Step 2 validates phone (including international codes) when phone is selected', () => {
    assert.equal(isValidPhone('+44 20 7946 0958'), true);
    assert.equal(isValidPhone('+91 98000 12345'), true);
    assert.equal(isValidPhone('12345'), false);
    assert.equal(isValidEmail('family@example.in'), true);

    const goodPhone = makeValidFictionalData({
      contactMethod: 'phone',
      contactEmail: '',
      contactPhone: '+971 50 000 0000',
    });
    assert.deepEqual(validateStep(2, goodPhone, 'en'), []);
  });

  it('6. Step 2 rejects messages longer than the maximum character limit', () => {
    const longMsg = 'a'.repeat(MESSAGE_MAX_LENGTH + 1);
    const data = makeValidFictionalData({ message: longMsg });
    const errors = validateStep(2, data, 'en');
    assert.equal(errors.length, 1);
    assert.equal(errors[0].field, 'message');
    assert.equal(errors[0].code, 'messageTooLong');
  });

  it('7. Step 3 starts with all consent checkboxes unticked by default', () => {
    const fresh = createInitialFormData();
    assert.equal(fresh.isParentOrGuardian, false);
    assert.equal(fresh.consentToContact, false);
    assert.equal(fresh.consentToKeepEnquiry, false);
  });

  it('8. Step 3 blocks progression unless guardian, contact, and keep boxes are all ticked', () => {
    const noneTicked = makeValidFictionalData({
      isParentOrGuardian: false,
      consentToContact: false,
      consentToKeepEnquiry: false,
    });
    assert.equal(validateStep(3, noneTicked, 'en').length, 3);

    const onlyGuardian = makeValidFictionalData({
      isParentOrGuardian: true,
      consentToContact: false,
      consentToKeepEnquiry: false,
    });
    assert.deepEqual(
      validateStep(3, onlyGuardian, 'en').map((e) => e.field),
      ['consentToContact', 'consentToKeepEnquiry']
    );

    const missingKeep = makeValidFictionalData({
      isParentOrGuardian: true,
      consentToContact: true,
      consentToKeepEnquiry: false,
    });
    assert.deepEqual(
      validateStep(3, missingKeep, 'en').map((e) => e.field),
      ['consentToKeepEnquiry']
    );
  });

  it('9. Switching EN/HI translates active error messages while preserving typed input values', () => {
    const draft = makeValidFictionalData({
      childFirstName: 'Aarav',
      parentName: 'Meera Sharma',
      contactEmail: 'invalid-email',
    });
    const enErrors = validateStep(2, draft, 'en');
    const hiErrors = translateErrors(enErrors, 'hi');

    assert.equal(hiErrors.length, 1);
    assert.equal(hiErrors[0].field, 'contactEmail');
    assert.equal(hiErrors[0].code, 'emailInvalid');
    assert.notEqual(hiErrors[0].message, enErrors[0].message);
    assert.equal(draft.childFirstName, 'Aarav');
    assert.equal(draft.parentName, 'Meera Sharma');
    assert.equal(draft.contactEmail, 'invalid-email');
    assert.ok(TRANSLATIONS.hi.form.notice.heading.length > 0);
  });

  it('10. Submit adapter blocks submission if any consent box is unticked, even in dummy mode', async () => {
    const adapter = createSubmitAdapter({ mode: 'dummy' });
    const incomplete = makeValidFictionalData({ consentToKeepEnquiry: false });
    const result = await adapter(incomplete, 'en');

    assert.equal(result.ok, false);
    assert.equal(result.networkCalled, false);
    assert.equal(result.error, 'CONSENT_INCOMPLETE');
  });

  it('11. Dummy mode sends zero network requests and prints no personal data to console', async () => {
    let fetchCount = 0;
    const originalFetch = globalThis.fetch;
    globalThis.fetch = async () => {
      fetchCount += 1;
      throw new Error('fetch should not be called in dummy mode');
    };

    const capturedConsole = [];
    const origLog = console.log;
    const origWarn = console.warn;
    const origInfo = console.info;
    console.log = (...args) => capturedConsole.push(args.map(String).join(' '));
    console.warn = (...args) => capturedConsole.push(args.map(String).join(' '));
    console.info = (...args) => capturedConsole.push(args.map(String).join(' '));

    try {
      const data = makeValidFictionalData();
      const adapter = createSubmitAdapter({ mode: 'dummy' });
      const result = await adapter(data, 'en');

      assert.equal(result.ok, true);
      assert.equal(result.mode, 'dummy');
      assert.equal(result.networkCalled, false);
      assert.equal(fetchCount, 0);
      assert.match(result.referenceId, /^GF-DEMO-\d{4}$/);

      const allLogs = capturedConsole.join('\n');
      assert.equal(
        textContainsPersonalData(allLogs, [
          data.childFirstName,
          data.parentName,
          data.contactEmail,
        ]),
        false
      );
    } finally {
      globalThis.fetch = originalFetch;
      console.log = origLog;
      console.warn = origWarn;
      console.info = origInfo;
    }
  });

  it('12. Endpoint mode sends only minimized fields (single contact channel and notice version)', async () => {
    let capturedUrl = '';
    let capturedBody = '';
    const adapter = createSubmitAdapter({
      mode: 'endpoint',
      endpointUrl: 'https://example.invalid/admissions/enquiry',
      fetchImpl: async (url, init) => {
        capturedUrl = String(url);
        capturedBody = String((init && init.body) || '');
        return new Response(JSON.stringify({ ok: true }), { status: 200 });
      },
    });

    const data = makeValidFictionalData({
      contactMethod: 'phone',
      contactEmail: 'unused@example.com',
      contactPhone: '+91 98000 00000',
      message: '   ',
    });
    const result = await adapter(data, 'hi');

    assert.equal(result.ok, true);
    assert.equal(result.networkCalled, true);
    assert.equal(capturedUrl, 'https://example.invalid/admissions/enquiry');

    const payload = JSON.parse(capturedBody);
    assert.equal(payload.contactMethod, 'phone');
    assert.equal(payload.contactValue, '+91 98000 00000');
    assert.equal(payload.language, 'hi');
    assert.equal(payload.noticeVersion, NOTICE_VERSION);
    assert.equal('contactEmail' in payload, false);
    assert.equal('message' in payload, false);
  });

  it('13. Safe handling detects personal keys in URLs and confirms clean URLs pass', () => {
    assert.equal(urlContainsPersonalKeys('https://school.example/enquiry'), false);
    assert.equal(urlContainsPersonalKeys('https://school.example/enquiry?lang=hi'), false);
    assert.equal(
      urlContainsPersonalKeys('https://school.example/enquiry?childFirstName=Aarav'),
      true
    );
    assert.equal(
      urlContainsPersonalKeys('https://school.example/enquiry#contactEmail=a@b.com'),
      true
    );

    const minimized = buildMinimizedPayload(makeValidFictionalData(), 'en');
    for (const excluded of EXCLUDED_FIELDS_LIST) {
      assert.equal(excluded in minimized, false);
    }
  });

  it('14. Full three-step validation succeeds on complete fictional input', () => {
    const errors = validateAllSteps(makeValidFictionalData(), 'en');
    assert.deepEqual(errors, []);
  });

  it('15. Consent Banner Kit v2 keeps analytics off until accepted and supports withdrawal', () => {
    const storage = createMemoryStorage();
    assert.equal(loadAnalyticsPreference(storage), null);
    assert.equal(shouldRunAnalytics('unset'), false);
    assert.equal(shouldRunAnalytics('declined'), false);

    saveAnalyticsPreference('declined', storage);
    assert.equal(loadAnalyticsPreference(storage).choice, 'declined');
    assert.equal(shouldRunAnalytics('declined'), false);

    saveAnalyticsPreference('accepted', storage);
    assert.equal(loadAnalyticsPreference(storage).choice, 'accepted');
    assert.equal(shouldRunAnalytics('accepted'), true);

    clearAnalyticsPreference(storage);
    assert.equal(loadAnalyticsPreference(storage), null);
  });

  it('16. App source files contain no console.log or URL history writes with personal data', () => {
    const fs = require('node:fs');
    const path = require('node:path');
    const jsDir = path.join(__dirname, '..', 'js');
    const files = fs.readdirSync(jsDir).filter((f) => f.endsWith('.js'));
    for (const file of files) {
      const content = fs.readFileSync(path.join(jsDir, file), 'utf8');
      assert.equal(/console\.(log|info|warn|debug)\s*\(/.test(content), false, file);
      assert.equal(/history\.(pushState|replaceState)\s*\(/.test(content), false, file);
    }
  });

  it('17. Consent Banner Kit v2 fails closed on corrupted JSON, old version, or broken storage', () => {
    const corruptStorage = createMemoryStorage();
    corruptStorage.setItem(BANNER_STORAGE_KEY, '{not-valid-json');
    assert.equal(loadAnalyticsPreference(corruptStorage), null);

    const oldVersionStorage = createMemoryStorage();
    oldVersionStorage.setItem(
      BANNER_STORAGE_KEY,
      JSON.stringify({ choice: 'accepted', version: '1.0', updatedAt: '' })
    );
    assert.equal(loadAnalyticsPreference(oldVersionStorage), null);

    const throwingStorage = {
      getItem() {
        throw new Error('storage disabled');
      },
      setItem() {
        throw new Error('storage disabled');
      },
      removeItem() {
        throw new Error('storage disabled');
      },
    };
    assert.equal(loadAnalyticsPreference(throwingStorage), null);
    assert.equal(saveAnalyticsPreference('declined', throwingStorage).choice, 'declined');
  });

  it('18. Deferred plain-text analytics scripts stay inert until accepted and never inject twice', () => {
    const appended = [];
    const attrs = new Map([['data-src', 'https://example.invalid/analytics.js']]);
    const scriptNode = {
      textContent: '',
      getAttribute: (k) => (attrs.has(k) ? attrs.get(k) : null),
      setAttribute: (k, v) => attrs.set(k, v),
      parentNode: { appendChild: (el) => appended.push(el) },
    };
    const fakeDoc = {
      querySelectorAll: () => [scriptNode],
      createElement: () => {
        const elAttrs = new Map();
        return {
          src: '',
          async: false,
          textContent: '',
          setAttribute: (k, v) => elAttrs.set(k, v),
          getAttribute: (k) => (elAttrs.has(k) ? elAttrs.get(k) : null),
        };
      },
    };

    assert.equal(activateDeferredAnalyticsScripts('unset', fakeDoc), 0);
    assert.equal(activateDeferredAnalyticsScripts('declined', fakeDoc), 0);
    assert.equal(appended.length, 0);

    assert.equal(activateDeferredAnalyticsScripts('accepted', fakeDoc), 1);
    assert.equal(appended.length, 1);
    assert.equal(appended[0].src, 'https://example.invalid/analytics.js');

    // Second call must NOT inject the same script again
    assert.equal(activateDeferredAnalyticsScripts('accepted', fakeDoc), 0);
    assert.equal(appended.length, 1);
  });

  it('19. Withdrawal flags a refresh note only when analytics scripts were active in session', () => {
    assert.equal(needsReloadAfterWithdrawal('accepted', 'declined', true), true);
    assert.equal(needsReloadAfterWithdrawal('accepted', 'declined', false), false);
    assert.equal(needsReloadAfterWithdrawal('unset', 'declined', true), false);
  });
});
