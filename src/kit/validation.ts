/**
 * Pure, framework-agnostic validation helpers for each step of the form.
 * Returns structured field errors with deterministic field IDs so focus can
 * move directly to the first invalid control and the top error summary links
 * stay accurate across EN/HI language switches.
 */

import { MESSAGE_MAX_LENGTH, type EnquiryFormData, type Language, type StepNumber } from './constants.ts';
import { TRANSLATIONS } from './i18n.ts';

export type ErrorFieldKey =
  | 'childFirstName'
  | 'classApplyingFor'
  | 'academicYear'
  | 'parentName'
  | 'contactEmail'
  | 'contactPhone'
  | 'message'
  | 'isParentOrGuardian'
  | 'consentToContact'
  | 'consentToKeepEnquiry';

export type ErrorMessageCode =
  | 'childFirstNameRequired'
  | 'childFirstNameTooShort'
  | 'childFirstNameTooLong'
  | 'classRequired'
  | 'academicYearRequired'
  | 'parentNameRequired'
  | 'parentNameTooShort'
  | 'parentNameTooLong'
  | 'emailRequired'
  | 'emailInvalid'
  | 'phoneRequired'
  | 'phoneInvalid'
  | 'messageTooLong'
  | 'guardianRequired'
  | 'consentContactRequired'
  | 'consentKeepRequired';

export interface FieldError {
  field: ErrorFieldKey;
  code: ErrorMessageCode;
  message: string;
}

const SIMPLE_EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function isValidEmail(raw: string): boolean {
  const value = raw.trim();
  return SIMPLE_EMAIL_PATTERN.test(value) && value.length <= 120;
}

export function isValidPhone(raw: string): boolean {
  const value = raw.trim();
  // Allow digits, spaces, +, -, parentheses; require 7 to 15 digits total (E.164 range)
  if (!/^[+\d\s\-()]+$/.test(value)) {
    return false;
  }
  const digitCount = value.replace(/\D/g, '').length;
  return digitCount >= 7 && digitCount <= 15;
}

export function validateStep(
  step: StepNumber,
  data: EnquiryFormData,
  lang: Language,
): FieldError[] {
  const messages = TRANSLATIONS[lang].form.errors;
  const errors: FieldError[] = [];

  if (step === 1) {
    const childName = data.childFirstName.trim();
    if (!childName) {
      errors.push({ field: 'childFirstName', code: 'childFirstNameRequired', message: messages.childFirstNameRequired });
    } else if (childName.length < 2) {
      errors.push({ field: 'childFirstName', code: 'childFirstNameTooShort', message: messages.childFirstNameTooShort });
    } else if (childName.length > 60) {
      errors.push({ field: 'childFirstName', code: 'childFirstNameTooLong', message: messages.childFirstNameTooLong });
    }

    if (!data.classApplyingFor) {
      errors.push({ field: 'classApplyingFor', code: 'classRequired', message: messages.classRequired });
    }

    if (!data.academicYear) {
      errors.push({ field: 'academicYear', code: 'academicYearRequired', message: messages.academicYearRequired });
    }
  }

  if (step === 2) {
    const parentName = data.parentName.trim();
    if (!parentName) {
      errors.push({ field: 'parentName', code: 'parentNameRequired', message: messages.parentNameRequired });
    } else if (parentName.length < 2) {
      errors.push({ field: 'parentName', code: 'parentNameTooShort', message: messages.parentNameTooShort });
    } else if (parentName.length > 80) {
      errors.push({ field: 'parentName', code: 'parentNameTooLong', message: messages.parentNameTooLong });
    }

    if (data.contactMethod === 'email') {
      const email = data.contactEmail.trim();
      if (!email) {
        errors.push({ field: 'contactEmail', code: 'emailRequired', message: messages.emailRequired });
      } else if (!isValidEmail(email)) {
        errors.push({ field: 'contactEmail', code: 'emailInvalid', message: messages.emailInvalid });
      }
    } else {
      const phone = data.contactPhone.trim();
      if (!phone) {
        errors.push({ field: 'contactPhone', code: 'phoneRequired', message: messages.phoneRequired });
      } else if (!isValidPhone(phone)) {
        errors.push({ field: 'contactPhone', code: 'phoneInvalid', message: messages.phoneInvalid });
      }
    }

    if (data.message.length > MESSAGE_MAX_LENGTH) {
      errors.push({ field: 'message', code: 'messageTooLong', message: messages.messageTooLong });
    }
  }

  if (step === 3) {
    if (!data.isParentOrGuardian) {
      errors.push({ field: 'isParentOrGuardian', code: 'guardianRequired', message: messages.guardianRequired });
    }
    if (!data.consentToContact) {
      errors.push({ field: 'consentToContact', code: 'consentContactRequired', message: messages.consentContactRequired });
    }
    if (!data.consentToKeepEnquiry) {
      errors.push({ field: 'consentToKeepEnquiry', code: 'consentKeepRequired', message: messages.consentKeepRequired });
    }
  }

  return errors;
}

export function validateAllSteps(data: EnquiryFormData, lang: Language): FieldError[] {
  return [
    ...validateStep(1, data, lang),
    ...validateStep(2, data, lang),
    ...validateStep(3, data, lang),
  ];
}

export function translateErrors(errors: FieldError[], lang: Language): FieldError[] {
  const messages = TRANSLATIONS[lang].form.errors;
  return errors.map((err) => ({
    ...err,
    message: messages[err.code],
  }));
}

export const FIELD_ELEMENT_IDS: Record<ErrorFieldKey, string> = {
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
