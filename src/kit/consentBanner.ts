/**
 * Reused Consent Banner Kit — Version 2 (analytics choice only).
 *
 * Kept strictly separate from the admissions child-data consent step inside
 * the form. Stores only a non-identifying preference value.
 *
 * Improvements made from Version 1 notes:
 * 1. Equal visual weight for "Accept analytics" and "Decline analytics"
 *    (removed asymmetric button emphasis from Version 1).
 * 2. Added a clear reopen/withdrawal flow (footer trigger) plus keyboard
 *    Escape handling and clean focus return to the trigger button.
 * 3. Default-off gating: analytics stays strictly inactive until explicitly
 *    accepted — dismissing or ignoring the banner never implies acceptance.
 */

import { CONSENT_BANNER_VERSION } from './constants.ts';

export type AnalyticsChoice = 'unset' | 'accepted' | 'declined';

export interface StoredBannerPreference {
  choice: Exclude<AnalyticsChoice, 'unset'>;
  version: string;
  updatedAt: string;
}

export const BANNER_STORAGE_KEY = 'greenfield_analytics_choice_v2';

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

function getDefaultStorage(): StorageLike | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    return null;
  }
}

export function loadAnalyticsPreference(
  storage: StorageLike | null = getDefaultStorage(),
): StoredBannerPreference | null {
  if (!storage) return null;
  try {
    const raw = storage.getItem(BANNER_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredBannerPreference>;
    if (
      (parsed.choice === 'accepted' || parsed.choice === 'declined') &&
      parsed.version === CONSENT_BANNER_VERSION
    ) {
      return {
        choice: parsed.choice,
        version: parsed.version,
        updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : '',
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function saveAnalyticsPreference(
  choice: Exclude<AnalyticsChoice, 'unset'>,
  storage: StorageLike | null = getDefaultStorage(),
): StoredBannerPreference {
  const record: StoredBannerPreference = {
    choice,
    version: CONSENT_BANNER_VERSION,
    updatedAt: new Date().toISOString(),
  };

  if (storage) {
    try {
      storage.setItem(BANNER_STORAGE_KEY, JSON.stringify(record));
    } catch {
      // Gracefully ignore storage quota / privacy mode blocks
    }
  }

  return record;
}

export function clearAnalyticsPreference(
  storage: StorageLike | null = getDefaultStorage(),
): void {
  if (!storage) return;
  try {
    storage.removeItem(BANNER_STORAGE_KEY);
  } catch {
    // Ignore storage access errors
  }
}

/**
 * Explicit gating helper: analytics may only run when the stored preference
 * is actively "accepted" on the current banner version.
 */
export function shouldRunAnalytics(choice: AnalyticsChoice): boolean {
  return choice === 'accepted';
}
