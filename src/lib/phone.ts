/**
 * Russian phone number utilities
 * Handles +7 / 8 / 7 prefixes, validates mobile numbers, formats for display.
 */

/** Strip everything except digits */
function digitsOnly(value: string): string {
  return value.replace(/\D/g, '')
}

/**
 * Normalize any Russian phone input to E.164 (+7XXXXXXXXXX).
 * Returns null if the number is invalid.
 *
 * Accepts:
 *   +79161234567   →  +79161234567
 *   79161234567    →  +79161234567
 *   89161234567    →  +79161234567
 *   9161234567     →  +79161234567
 */
export function toE164(raw: string): string | null {
  const digits = digitsOnly(raw)

  if (digits.length === 11 && (digits.startsWith('7') || digits.startsWith('8'))) {
    return '+7' + digits.slice(1)
  }

  if (digits.length === 10) {
    return '+7' + digits
  }

  return null
}

/**
 * Format a partial or complete digit string as a Russian phone number.
 * Used for controlled input display: +7 (916) 123-45-67
 */
export function formatPhoneInput(raw: string): string {
  const digits = digitsOnly(raw)

  // Drop leading 7 or 8 if user typed it — we always show +7 as prefix
  const local = digits.startsWith('7') || digits.startsWith('8')
    ? digits.slice(1)
    : digits

  const d = local.slice(0, 10) // cap at 10 local digits

  let result = '+7'
  if (d.length === 0) return result

  result += ' (' + d.slice(0, 3)
  if (d.length < 4) return result

  result += ') ' + d.slice(3, 6)
  if (d.length < 7) return result

  result += '-' + d.slice(6, 8)
  if (d.length < 9) return result

  result += '-' + d.slice(8, 10)
  return result
}

/** Returns true if the formatted/raw value represents a complete 10-digit local number */
export function isValidRussianPhone(raw: string): boolean {
  return toE164(raw) !== null
}

/** Extract just the local 10 digits from any Russian format (for display) */
export function localDigits(raw: string): string {
  const digits = digitsOnly(raw)
  if (digits.length === 11) return digits.slice(1)
  if (digits.length === 10) return digits
  return ''
}
