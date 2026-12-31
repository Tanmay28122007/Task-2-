/**
 * Pure validation and step-navigation helpers for the 3-step enquiry form.
 */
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

  var SIMPLE_EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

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
    return SIMPLE_EMAIL_PATTERN.test(value) && value.length <= 120;
  }

  function isValidPhone(raw) {
    var value = String(raw || '').trim();
    if (!/^[+\d\s\-()]+$/.test(value)) {
      return false;
    }
    var digitCount = value.replace(/\D/g, '').length;
    return digitCount >= 7 && digitCount <= 15;
  }

  function validateStep(step, data, lang) {
    var messages = i18n.TRANSLATIONS[lang].form.errors;
    var errors = [];

    if (step === 1) {
      var childName = String(data.childFirstName || '').trim();
      if (!childName) {
        errors.push({
          field: 'childFirstName',
          code: 'childFirstNameRequired',
          message: messages.childFirstNameRequired,
        });
      } else if (childName.length < 2) {
        errors.push({
          field: 'childFirstName',
          code: 'childFirstNameTooShort',
          message: messages.childFirstNameTooShort,
        });
      } else if (childName.length > 60) {
        errors.push({
          field: 'childFirstName',
          code: 'childFirstNameTooLong',
          message: messages.childFirstNameTooLong,
        });
      }

      if (!data.classApplyingFor) {
        errors.push({
          field: 'classApplyingFor',
          code: 'classRequired',
          message: messages.classRequired,
        });
      }

      if (!data.academicYear) {
        errors.push({
          field: 'academicYear',
          code: 'academicYearRequired',
          message: messages.academicYearRequired,
        });
      }
    }

    if (step === 2) {
      var parentName = String(data.parentName || '').trim();
      if (!parentName) {
        errors.push({
          field: 'parentName',
          code: 'parentNameRequired',
          message: messages.parentNameRequired,
        });
      } else if (parentName.length < 2) {
        errors.push({
          field: 'parentName',
          code: 'parentNameTooShort',
          message: messages.parentNameTooShort,
        });
      } else if (parentName.length > 80) {
        errors.push({
          field: 'parentName',
          code: 'parentNameTooLong',
          message: messages.parentNameTooLong,
        });
      }

      if (data.contactMethod === 'email') {
        var email = String(data.contactEmail || '').trim();
        if (!email) {
          errors.push({
            field: 'contactEmail',
            code: 'emailRequired',
            message: messages.emailRequired,
          });
        } else if (!isValidEmail(email)) {
          errors.push({
            field: 'contactEmail',
            code: 'emailInvalid',
            message: messages.emailInvalid,
          });
        }
      } else {
        var phone = String(data.contactPhone || '').trim();
        if (!phone) {
          errors.push({
            field: 'contactPhone',
            code: 'phoneRequired',
            message: messages.phoneRequired,
          });
        } else if (!isValidPhone(phone)) {
          errors.push({
            field: 'contactPhone',
            code: 'phoneInvalid',
            message: messages.phoneInvalid,
          });
        }
      }

      if (String(data.message || '').length > constants.MESSAGE_MAX_LENGTH) {
        errors.push({
          field: 'message',
          code: 'messageTooLong',
          message: messages.messageTooLong,
        });
      }
    }

    if (step === 3) {
      if (!data.isParentOrGuardian) {
        errors.push({
          field: 'isParentOrGuardian',
          code: 'guardianRequired',
          message: messages.guardianRequired,
        });
      }
      if (!data.consentToContact) {
        errors.push({
          field: 'consentToContact',
          code: 'consentContactRequired',
          message: messages.consentContactRequired,
        });
      }
      if (!data.consentToKeepEnquiry) {
        errors.push({
          field: 'consentToKeepEnquiry',
          code: 'consentKeepRequired',
          message: messages.consentKeepRequired,
        });
      }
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
    var messages = i18n.TRANSLATIONS[lang].form.errors;
    return errors.map(function (err) {
      return {
        field: err.field,
        code: err.code,
        message: messages[err.code],
      };
    });
  }

  function canAdvanceStep(currentStep, data, lang) {
    var errors = validateStep(currentStep, data, lang);
    if (errors.length > 0) {
      return {
        allowed: false,
        nextStep: currentStep,
        errors: errors,
      };
    }
    return {
      allowed: true,
      nextStep: currentStep < 3 ? currentStep + 1 : 3,
      errors: [],
    };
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
