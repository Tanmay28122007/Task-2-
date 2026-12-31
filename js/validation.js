(function (root) {
  'use strict';

  var constants =
    typeof module !== 'undefined' && module.exports
      ? require('./constants.js')
      : root.GreenfieldKit.constants;
  var i18n =
    typeof module !== 'undefined' && module.exports
      ? require('./i18n.js')
      : root.GreenfieldKit.i18n;

  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  var FIELD_ELEMENT_IDS = {
    childFirstName: 'field-child-first-name',
    classApplyingFor: 'field-class-applying-for',
    academicYear: 'field-academic-year',
    parentName: 'field-parent-name',
    contactEmail: 'field-contact-email',
    contactPhone: 'field-contact-phone',
    message: 'field-message',
    isParentOrGuardian: 'field-consent-guardian',
    consentToContact: 'field-consent-contact',
    consentToKeepEnquiry: 'field-consent-keep',
  };

  function isValidEmail(raw) {
    var value = String(raw || '').trim();
    return EMAIL_RE.test(value) && value.length <= 120;
  }

  function isValidPhone(raw) {
    var value = String(raw || '').trim();
    if (!/^[+\d\s\-()]+$/.test(value)) return false;
    var digits = value.replace(/\D/g, '').length;
    return digits >= 7 && digits <= 15;
  }

  function validateStep(step, data, lang) {
    var msgs = i18n.TRANSLATIONS[lang].form.errors;
    var errors = [];

    function add(field, code) {
      errors.push({ field: field, code: code, message: msgs[code] });
    }

    if (step === 1) {
      var childName = String(data.childFirstName || '').trim();
      if (!childName) add('childFirstName', 'childFirstNameRequired');
      else if (childName.length < 2) add('childFirstName', 'childFirstNameTooShort');
      else if (childName.length > 60) add('childFirstName', 'childFirstNameTooLong');

      if (!data.classApplyingFor) add('classApplyingFor', 'classRequired');
      if (!data.academicYear) add('academicYear', 'academicYearRequired');
    }

    if (step === 2) {
      var parentName = String(data.parentName || '').trim();
      if (!parentName) add('parentName', 'parentNameRequired');
      else if (parentName.length < 2) add('parentName', 'parentNameTooShort');
      else if (parentName.length > 80) add('parentName', 'parentNameTooLong');

      if (data.contactMethod === 'email') {
        var email = String(data.contactEmail || '').trim();
        if (!email) add('contactEmail', 'emailRequired');
        else if (!isValidEmail(email)) add('contactEmail', 'emailInvalid');
      } else {
        var phone = String(data.contactPhone || '').trim();
        if (!phone) add('contactPhone', 'phoneRequired');
        else if (!isValidPhone(phone)) add('contactPhone', 'phoneInvalid');
      }

      if (String(data.message || '').length > constants.MESSAGE_MAX_LENGTH) {
        add('message', 'messageTooLong');
      }
    }

    if (step === 3) {
      if (!data.isParentOrGuardian) add('isParentOrGuardian', 'guardianRequired');
      if (!data.consentToContact) add('consentToContact', 'consentContactRequired');
      if (!data.consentToKeepEnquiry) add('consentToKeepEnquiry', 'consentKeepRequired');
    }

    return errors;
  }

  function validateAllSteps(data, lang) {
    return validateStep(1, data, lang).concat(
      validateStep(2, data, lang),
      validateStep(3, data, lang)
    );
  }

  function translateErrors(errors, lang) {
    var msgs = i18n.TRANSLATIONS[lang].form.errors;
    return errors.map(function (err) {
      return { field: err.field, code: err.code, message: msgs[err.code] };
    });
  }

  function canAdvanceStep(currentStep, data, lang) {
    var errors = validateStep(currentStep, data, lang);
    if (errors.length > 0) {
      return { allowed: false, nextStep: currentStep, errors: errors };
    }
    return { allowed: true, nextStep: currentStep < 3 ? currentStep + 1 : 3, errors: [] };
  }

  function getPreviousStep(currentStep) {
    return currentStep > 1 ? currentStep - 1 : 1;
  }

  var api = {
    FIELD_ELEMENT_IDS: FIELD_ELEMENT_IDS,
    isValidEmail: isValidEmail,
    isValidPhone: isValidPhone,
    validateStep: validateStep,
    validateAllSteps: validateAllSteps,
    translateErrors: translateErrors,
    canAdvanceStep: canAdvanceStep,
    getPreviousStep: getPreviousStep,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.GreenfieldKit = root.GreenfieldKit || {};
    root.GreenfieldKit.validation = api;
  }
})(typeof window !== 'undefined' ? window : null);
