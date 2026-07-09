/**
 * Accent-preserving, case-folded spelling key used to detect duplicate names.
 *
 * Two spellings that differ only by case collide (e.g. "José" and "josé");
 * spellings that differ by accents/diacritics do NOT (e.g. "José" and "Jose").
 * Stored on `Name.nameNormalized` (unique) as the race-proof duplicate guard,
 * and mirrored by a case-insensitive query for the friendly pre-check.
 */
export function normalizeName(input: string): string {
  return input.trim().normalize('NFC').toLowerCase();
}
