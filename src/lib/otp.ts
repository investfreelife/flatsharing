import crypto from 'crypto'

/**
 * Generate a cryptographically secure 6-digit OTP.
 * Uses crypto.randomInt so it's never Math.random().
 */
export function generateOTP(): string {
  // randomInt(0, 1_000_000) → [0, 999999], zero-pad to always get 6 digits
  return crypto.randomInt(0, 1_000_000).toString().padStart(6, '0')
}

/** OTP expiry: 5 minutes from now */
export function otpExpiresAt(): Date {
  return new Date(Date.now() + 5 * 60 * 1000)
}

/** Returns true if the expiry date hasn't passed yet */
export function isOTPValid(expiresAt: string | Date): boolean {
  return new Date(expiresAt) > new Date()
}
