import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  EXCLUDED_FIELDS_LIST,
  INITIAL_FORM_DATA,
  MESSAGE_MAX_LENGTH,
  NOTICE_VERSION,
  type EnquiryFormData,
} from '../src/kit/constants.ts';
import {
  clearAnalyticsPreference,
  loadAnalyticsPreference,
  saveAnalyticsPreference,
  shouldRunAnalytics,
  type StorageLike,
} from '../src/kit/consentBanner.ts';
import { textContainsPersonalData, urlContainsPersonalKeys } from '../src/kit/safeHandling.ts';
import { buildMinimizedPayload, createSubmitAdapter } from '../src/kit/submitAdapter.ts';
import {
  FIELD_ELEMENT_IDS,
  isValidEmail,
  isValidPhone,
  translateErrors,
  validateAllSteps,
  validateStep,
} from '../src/kit/validation.ts';

function makeValidFictionalData(overrides: Partial<EnquiryFormData> = {}): EnquiryFormData {
  return {
    ...INITIAL_FORM_DATA,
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
    ...overrides,
  };
}

function createMemoryStorage(): StorageLike {
  const map = new Map<string, string>();
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => {
      map.set(key, value);
    },
    removeItem: (key) => {
      map.delete(key);
    },
  };
}

describe('Greenfield Admissions Enquiry Kit — automated tests', () => {
  it('1. Step 1 validation blocks empty required fields and returns mapped field IDs', () => {
    const errors = validateStep(1, INITIAL_FORM_DATA, 'en');
    assert.equal(errors.length, 3);
    assert.deepEqual(
      errors.map((e) => e.field),
      ['childFirstName', 'classApplyingFor', 'academicYear'],
    );
    for (const err of errors) {
      assert.ok(FIELD_ELEMENT_IDS[err.field].startsWith('field-'));
    }
  });

  it('2. Step 1 passes with valid fictional child details', () => {
    const data = makeValidFictionalData();
    assert.deepEqual(validateStep(1, data, 'en'), []);
    assert.deepEqual(validateStep(1, data, 'hi'), []);
  });

  it('3. Step 2 validates email when email is selected and ignores empty phone', () => {
    const badEmail = makeValidFictionalData({ contactMethod: 'email', contactEmail: 'not-an-email' });
    const errors = validateStep(2, badEmail, 'en');
    assert.equal(errors.length, 1);
    assert.equal(errors[0].field, 'contactEmail');
    assert.equal(errors[0].code, 'emailInvalid');

    const goodEmail = makeValidFictionalData({ contactMethod: 'email', contactEmail: 'parent@example.org', contactPhone: '' });
    assert.deepEqual(validateStep(2, goodEmail, 'en'), []);
  });

  it('4. Step 2 validates phone (including international codes) when phone is selected', () => {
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

  it('5. Step 2 rejects messages longer than the maximum character limit', () => {
    const longMsg = 'a'.repeat(MESSAGE_MAX_LENGTH + 1);
    const data = makeValidFictionalData({ message: longMsg });
    const errors = validateStep(2, data, 'en');
    assert.equal(errors.length, 1);
    assert.equal(errors[0].field, 'message');
    assert.equal(errors[0].code, 'messageTooLong');
  });

  it('6. Step 3 starts with all consent checkboxes unticked by default', () => {
    assert.equal(INITIAL_FORM_DATA.isParentOrGuardian, false);
    assert.equal(INITIAL_FORM_DATA.consentToContact, false);
    assert.equal(INITIAL_FORM_DATA.consentToKeepEnquiry, false);
  });

  it('7. Step 3 blocks progression unless guardian, contact, and keep boxes are all ticked', () => {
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
      ['consentToContact', 'consentToKeepEnquiry'],
    );

    const missingKeep = makeValidFictionalData({
      isParentOrGuardian: true,
      consentToContact: true,
      consentToKeepEnquiry: false,
    });
    assert.deepEqual(
      validateStep(3, missingKeep, 'en').map((e) => e.field),
      ['consentToKeepEnquiry'],
    );
  });

  it('8. Switching language between EN and HI translates active error messages without losing codes', () => {
    const enErrors = validateStep(1, INITIAL_FORM_DATA, 'en');
    const hiErrors = translateErrors(enErrors, 'hi');

    assert.equal(hiErrors.length, enErrors.length);
    for (let i = 0; i < enErrors.length; i += 1) {
      assert.equal(hiErrors[i].field, enErrors[i].field);
      assert.equal(hiErrors[i].code, enErrors[i].code);
      assert.notEqual(hiErrors[i].message, enErrors[i].message);
      assert.ok(hiErrors[i].message.length > 5);
    }
  });

  it('9. Submit adapter blocks submission if any consent box is unticked, even in dummy mode', async () => {
    const adapter = createSubmitAdapter({ mode: 'dummy' });
    const incomplete = makeValidFictionalData({ consentToKeepEnquiry: false });
    const result = await adapter(incomplete, 'en');

    assert.equal(result.ok, false);
    assert.equal(result.networkCalled, false);
    assert.equal(result.error, 'CONSENT_INCOMPLETE');
  });

  it('10. Dummy mode sends zero network requests and prints no personal data to console', async () => {
    let fetchCount = 0;
    const originalFetch = globalThis.fetch;
    globalThis.fetch = (async () => {
      fetchCount += 1;
      throw new Error('fetch should not be called in dummy mode');
    }) as typeof fetch;

    const capturedConsole: string[] = [];
    const origLog = console.log;
    const origWarn = console.warn;
    const origInfo = console.info;
    console.log = (...args: unknown[]) => capturedConsole.push(args.map(String).join(' '));
    console.warn = (...args: unknown[]) => capturedConsole.push(args.map(String).join(' '));
    console.info = (...args: unknown[]) => capturedConsole.push(args.map(String).join(' '));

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
        textContainsPersonalData(allLogs, [data.childFirstName, data.parentName, data.contactEmail]),
        false,
      );
    } finally {
      globalThis.fetch = originalFetch;
      console.log = origLog;
      console.warn = origWarn;
      console.info = origInfo;
    }
  });

  it('11. Endpoint mode sends only minimized fields (single contact channel and notice version)', async () => {
    let capturedUrl = '';
    let capturedBody = '';
    const adapter = createSubmitAdapter({
      mode: 'endpoint',
      endpointUrl: 'https://example.invalid/admissions/enquiry',
      fetchImpl: (async (url: string | URL | Request, init?: RequestInit) => {
        capturedUrl = String(url);
        capturedBody = String(init?.body ?? '');
        return new Response(JSON.stringify({ ok: true }), { status: 200 });
      }) as typeof fetch,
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

    const payload = JSON.parse(capturedBody) as Record<string, unknown>;
    assert.equal(payload.contactMethod, 'phone');
    assert.equal(payload.contactValue, '+91 98000 00000');
    assert.equal(payload.language, 'hi');
    assert.equal(payload.noticeVersion, NOTICE_VERSION);
    assert.equal('contactEmail' in payload, false);
    assert.equal('message' in payload, false);
  });

  it('12. Safe handling detects personal keys in URLs and confirms clean URLs pass', () => {
    assert.equal(urlContainsPersonalKeys('https://school.example/enquiry'), false);
    assert.equal(urlContainsPersonalKeys('https://school.example/enquiry?lang=hi'), false);
    assert.equal(urlContainsPersonalKeys('https://school.example/enquiry?childFirstName=Aarav'), true);
    assert.equal(urlContainsPersonalKeys('https://school.example/enquiry#contactEmail=a@b.com'), true);

    const minimized = buildMinimizedPayload(makeValidFictionalData(), 'en');
    for (const excluded of EXCLUDED_FIELDS_LIST) {
      assert.equal(excluded in minimized, false);
    }
  });

  it('13. Full three-step validation succeeds on complete fictional input', () => {
    const errors = validateAllSteps(makeValidFictionalData(), 'en');
    assert.deepEqual(errors, []);
  });

  it('14. Consent Banner Kit v2 keeps analytics off until accepted and supports withdrawal', () => {
    const storage = createMemoryStorage();
    assert.equal(loadAnalyticsPreference(storage), null);
    assert.equal(shouldRunAnalytics('unset'), false);
    assert.equal(shouldRunAnalytics('declined'), false);

    saveAnalyticsPreference('declined', storage);
    assert.equal(loadAnalyticsPreference(storage)?.choice, 'declined');
    assert.equal(shouldRunAnalytics('declined'), false);

    saveAnalyticsPreference('accepted', storage);
    assert.equal(loadAnalyticsPreference(storage)?.choice, 'accepted');
    assert.equal(shouldRunAnalytics('accepted'), true);

    clearAnalyticsPreference(storage);
    assert.equal(loadAnalyticsPreference(storage), null);
  });
});
