/**
 * Helpers that prevent personal data from appearing in page URLs or console output.
 */

import { PERSONAL_DATA_KEYS } from './constants.ts';

/**
 * Checks whether a URL string contains any personal data key names in its
 * query string or hash fragment.
 */
export function urlContainsPersonalKeys(urlString: string): boolean {
  try {
    const parsed = new URL(urlString, 'https://example.invalid');
    const searchKeys = Array.from(parsed.searchParams.keys()).map((k) => k.toLowerCase());
    const hashLower = parsed.hash.toLowerCase();

    return PERSONAL_DATA_KEYS.some((key) => {
      const lower = key.toLowerCase();
      return (
        searchKeys.some((k) => k === lower || k.includes(lower)) ||
        hashLower.includes(`${lower}=`)
      );
    });
  } catch {
    return false;
  }
}

/**
 * Checks whether a string accidentally contains obvious personal values
 * (like an email address or a phone number with >=7 digits) or supplied values.
 */
export function textContainsPersonalData(
  text: string,
  knownValues: string[] = [],
): boolean {
  if (!text) return false;
  const emailPattern = /[^\s@]+@[^\s@]+\.[^\s@]{2,}/;
  if (emailPattern.test(text)) return true;

  const phonePattern = /(?:\+?\d[\d\s\-()]{6,}\d)/;
  if (phonePattern.test(text)) return true;

  const lowered = text.toLowerCase();
  return knownValues
    .map((v) => v.trim().toLowerCase())
    .filter((v) => v.length >= 2)
    .some((v) => lowered.includes(v));
}

/**
 * Strips any personal values before creating a non-identifying audit metadata
 * summary (safe to show in confirmation UI or inspect in tests).
 */
export function createSafeReferenceId(): string {
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return `GF-DEMO-${randomDigits}`;
}
