/**
 * Configurable Submit Adapter (framework-agnostic).
 *
 * - Default mode is "dummy": sends ZERO network requests, writes nothing to
 *   the page URL, and prints NO personal data to the console.
 * - "endpoint" mode sends a POST request to a caller-configured URL using a
 *   clean, minimized JSON payload (only the single chosen contact method is
 *   included; the unused email/phone field is omitted).
 */

import { NOTICE_VERSION, type ContactMethod, type EnquiryFormData, type Language } from './constants.ts';
import { createSafeReferenceId } from './safeHandling.ts';

export type SubmitMode = 'dummy' | 'endpoint';

export interface MinimizedEnquiryPayload {
  childFirstName: string;
  classApplyingFor: string;
  academicYear: string;
  parentName: string;
  contactMethod: ContactMethod;
  contactValue: string;
  preferredTime: string;
  message?: string;
  language: Language;
  noticeVersion: string;
  confirmations: {
    isParentOrGuardian: boolean;
    consentToContact: boolean;
    consentToKeepEnquiry: boolean;
  };
  submittedAtIso: string;
}

export interface SubmitResult {
  ok: boolean;
  mode: SubmitMode;
  referenceId: string;
  networkCalled: boolean;
  error?: string;
}

export interface SubmitAdapterConfig {
  mode: SubmitMode;
  endpointUrl?: string;
  fetchImpl?: typeof fetch;
}

/**
 * Builds the minimal payload by picking ONLY the selected contact channel
 * and omitting an empty optional message.
 */
export function buildMinimizedPayload(
  data: EnquiryFormData,
  lang: Language,
): MinimizedEnquiryPayload {
  const contactValue =
    data.contactMethod === 'email'
      ? data.contactEmail.trim()
      : data.contactPhone.trim();

  const trimmedMessage = data.message.trim();

  const payload: MinimizedEnquiryPayload = {
    childFirstName: data.childFirstName.trim(),
    classApplyingFor: data.classApplyingFor,
    academicYear: data.academicYear,
    parentName: data.parentName.trim(),
    contactMethod: data.contactMethod,
    contactValue,
    preferredTime: data.preferredTime,
    language: lang,
    noticeVersion: NOTICE_VERSION,
    confirmations: {
      isParentOrGuardian: data.isParentOrGuardian,
      consentToContact: data.consentToContact,
      consentToKeepEnquiry: data.consentToKeepEnquiry,
    },
    submittedAtIso: new Date().toISOString(),
  };

  if (trimmedMessage) {
    payload.message = trimmedMessage;
  }

  return payload;
}

export function createSubmitAdapter(config: SubmitAdapterConfig = { mode: 'dummy' }) {
  return async function submitEnquiry(
    data: EnquiryFormData,
    lang: Language,
  ): Promise<SubmitResult> {
    // Defense in depth: never proceed if any required confirmation is missing
    if (
      !data.isParentOrGuardian ||
      !data.consentToContact ||
      !data.consentToKeepEnquiry
    ) {
      return {
        ok: false,
        mode: config.mode,
        referenceId: '',
        networkCalled: false,
        error: 'CONSENT_INCOMPLETE',
      };
    }

    const payload = buildMinimizedPayload(data, lang);

    if (config.mode === 'dummy') {
      // Intentional no-op: no fetch call, no URL mutation, no console output with personal data.
      return {
        ok: true,
        mode: 'dummy',
        referenceId: createSafeReferenceId(),
        networkCalled: false,
      };
    }

    if (!config.endpointUrl) {
      return {
        ok: false,
        mode: 'endpoint',
        referenceId: '',
        networkCalled: false,
        error: 'ENDPOINT_NOT_CONFIGURED',
      };
    }

    const fetchFn = config.fetchImpl ?? globalThis.fetch;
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
      const response = await fetchFn(config.endpointUrl, {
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
          error: `HTTP_${response.status}`,
        };
      }

      return {
        ok: true,
        mode: 'endpoint',
        referenceId: createSafeReferenceId(),
        networkCalled: true,
      };
    } catch {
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
