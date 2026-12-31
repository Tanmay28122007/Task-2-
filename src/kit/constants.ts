/**
 * Framework-agnostic constants for the Greenfield International School
 * admissions enquiry kit (fictional exercise, Ref. ASJi/HR/TASK/2026/026).
 */

export type Language = 'en' | 'hi';

export type StepNumber = 1 | 2 | 3;

export type ContactMethod = 'email' | 'phone';

export const NOTICE_VERSION = 'GF-ADM-0.1-draft';

export const CONSENT_BANNER_VERSION = '2.0';

export const MESSAGE_MAX_LENGTH = 400;

export const CLASS_OPTIONS = [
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
] as const;

export type ClassOption = (typeof CLASS_OPTIONS)[number];

export const ACADEMIC_YEARS = ['2027-28', '2028-29'] as const;

export type AcademicYear = (typeof ACADEMIC_YEARS)[number];

export const PREFERRED_TIMES = [
  'anytime',
  'morning',
  'afternoon',
  'evening',
] as const;

export type PreferredTime = (typeof PREFERRED_TIMES)[number];

export interface EnquiryFormData {
  childFirstName: string;
  classApplyingFor: ClassOption | '';
  academicYear: AcademicYear | '';
  parentName: string;
  contactMethod: ContactMethod;
  contactEmail: string;
  contactPhone: string;
  preferredTime: PreferredTime;
  message: string;
  isParentOrGuardian: boolean;
  consentToContact: boolean;
  consentToKeepEnquiry: boolean;
}

export const INITIAL_FORM_DATA: EnquiryFormData = {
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

/**
 * Keys that represent personal data. Used by safe-handling helpers to confirm
 * none of these keys appear in URL query strings, URL hashes, or console output.
 */
export const PERSONAL_DATA_KEYS = [
  'childFirstName',
  'parentName',
  'contactEmail',
  'contactPhone',
  'message',
] as const;

/**
 * Fields intentionally excluded at enquiry stage to follow data minimization.
 */
export const EXCLUDED_FIELDS_LIST = [
  'id_numbers',
  'religion_caste',
  'photograph',
  'home_address',
] as const;
