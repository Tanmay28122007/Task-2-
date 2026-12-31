/**
 * Plain JavaScript constants for the Greenfield International School, Jaipur
 * admissions enquiry kit (fictional exercise, Ref. ASJi/HR/TASK/2026/026).
 */
(function (root) {
  'use strict';

  var NOTICE_VERSION = 'GF-ADM-0.1-draft';
  var CONSENT_BANNER_VERSION = '2.0';
  var MESSAGE_MAX_LENGTH = 400;

  var CLASS_OPTIONS = [
    'nursery',
    'lkg',
    'ukg',
    'class-1',
    'class-2',
    'class-3',
    'class-4',
    'class-5',
    'class-6',
    'class-7',
    'class-8',
    'class-9',
    'class-10',
    'class-11',
    'class-12',
  ];

  var ACADEMIC_YEARS = ['2027-28', '2028-29'];

  var PREFERRED_TIMES = ['anytime', 'morning', 'afternoon', 'evening'];

  function createInitialFormData() {
    return {
      childFirstName: '',
      classApplyingFor: '',
      academicYear: '',
      parentName: '',
      contactMethod: 'email',
      contactEmail: '',
      contactPhone: '',
      preferredTime: 'anytime',
      message: '',
      isParentOrGuardian: false,
      consentToContact: false,
      consentToKeepEnquiry: false,
    };
  }

  var INITIAL_FORM_DATA = Object.freeze(createInitialFormData());

  /**
   * Keys that represent personal data. Used by safe-handling helpers to check
   * that none appear in URL query strings, URL hashes, or console output.
   */
  var PERSONAL_DATA_KEYS = [
    'childFirstName',
    'parentName',
    'contactEmail',
    'contactPhone',
    'message',
  ];

  /**
   * Fields intentionally excluded at enquiry stage for data minimization.
   */
  var EXCLUDED_FIELDS_LIST = [
    'id_numbers',
    'religion_caste',
    'photograph',
    'home_address',
  ];

  var api = {
    NOTICE_VERSION: NOTICE_VERSION,
    CONSENT_BANNER_VERSION: CONSENT_BANNER_VERSION,
    MESSAGE_MAX_LENGTH: MESSAGE_MAX_LENGTH,
    CLASS_OPTIONS: CLASS_OPTIONS,
    ACADEMIC_YEARS: ACADEMIC_YEARS,
    PREFERRED_TIMES: PREFERRED_TIMES,
    INITIAL_FORM_DATA: INITIAL_FORM_DATA,
    createInitialFormData: createInitialFormData,
    PERSONAL_DATA_KEYS: PERSONAL_DATA_KEYS,
    EXCLUDED_FIELDS_LIST: EXCLUDED_FIELDS_LIST,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.GreenfieldKit = root.GreenfieldKit || {};
    root.GreenfieldKit.constants = api;
  }
})(typeof window !== 'undefined' ? window : null);
