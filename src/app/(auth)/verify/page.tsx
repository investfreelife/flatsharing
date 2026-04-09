'use client'

import { useState, useRef, useEffect, useCallback, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { ShieldCheck, ArrowLeft, Loader2, RotateCcw } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

const CODE_LENGTH = 6
const RESEND_COOLDOWN = 60

// useSearchParams requires a Suspense boundary — exported page wraps it below
function VerifyForm() {
  const router = useRouter()
  const params = useSearchParams()
  const phone = params.get('phone') ?? ''

  useEffect(() => {
    if (!phone) router.replace('/login')
  }, [phone, router])

  const [digits, setDigits] = useState<string[]>(Array(CODE_LENGTH).fill(''))
  const refs = useRef<(HTMLInputElement | null)[]>([])

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [cooldown, setCooldown] = useState(RESEND_COOLDOWN)
  const [resending, setResending] = useState(false)

  // Auto-focus first box
  useEffect(() => { refs.current[0]?.focus() }, [])

  // Resend cooldown ticker
  useEffect(() => {
    if (cooldown <= 0) return
    const t = setTimeout(() => setCooldown((c) => c - 1), 1_000)
    return () => clearTimeout(t)
  }, [cooldown])

  // ── Verify code ────────────────────────────────────────────────────────────

  const verifyCode = useCallback(async (code: string) => {
    setLoading(true)
    setError('')

    try {
      // Step 1: Verify OTP on our server → get tokenHash
      const res = await fetch('/api/auth/verify-sms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, code }),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error ?? 'Неверный код. Попробуйте снова.')
        setDigits(Array(CODE_LENGTH).fill(''))
        refs.current[0]?.focus()
        return
      }

      // Step 2: Exchange tokenHash for a real Supabase session in the browser
      const supabase = createClient()
      const { error: sessionError } = await supabase.auth.verifyOtp({
        token_hash: data.tokenHash,
        type: 'magiclink',
      })

      if (sessionError) {
        console.error('[verify] verifyOtp error:', sessionError)
        setError('Не удалось создать сессию. Попробуйте войти снова.')
        setDigits(Array(CODE_LENGTH).fill(''))
        refs.current[0]?.focus()
        return
      }

      router.replace('/dashboard')
    } catch {
      setError('Ошибка соединения. Проверьте интернет и попробуйте снова.')
      setDigits(Array(CODE_LENGTH).fill(''))
      refs.current[0]?.focus()
    } finally {
      setLoading(false)
    }
  }, [phone, router])

  // ── Digit input ────────────────────────────────────────────────────────────

  function handleChange(index: number, value: string) {
    // Paste handling — user pastes full 6-digit code
    if (value.length > 1) {
      const pasted = value.replace(/\D/g, '').slice(0, CODE_LENGTH)
      const next = Array(CODE_LENGTH).fill('')
      pasted.split('').forEach((ch, i) => { next[i] = ch })
      setDigits(next)
      setError('')
      const focusIdx = Math.min(pasted.length, CODE_LENGTH - 1)
      refs.current[focusIdx]?.focus()
      if (pasted.length === CODE_LENGTH) verifyCode(pasted)
      return
    }

    const ch = value.replace(/\D/g, '')
    const next = [...digits]
    next[index] = ch
    setDigits(next)
    setError('')

    if (ch && index < CODE_LENGTH - 1) refs.current[index + 1]?.focus()

    const code = next.join('')
    if (code.length === CODE_LENGTH && !next.includes('')) verifyCode(code)
  }

  function handleKeyDown(index: number, e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Backspace') {
      if (digits[index]) {
        const next = [...digits]
        next[index] = ''
        setDigits(next)
      } else if (index > 0) {
        refs.current[index - 1]?.focus()
      }
    }
    if (e.key === 'ArrowLeft' && index > 0) refs.current[index - 1]?.focus()
    if (e.key === 'ArrowRight' && index < CODE_LENGTH - 1) refs.current[index + 1]?.focus()
  }

  // ── Resend ─────────────────────────────────────────────────────────────────

  async function handleResend() {
    if (cooldown > 0 || resending || loading) return
    setResending(true)
    setError('')

    try {
      const res = await fetch('/api/auth/send-sms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error ?? 'Не удалось отправить SMS')
        return
      }
      if (data.__dev_code) console.info(`[DEV] OTP code: ${data.__dev_code}`)
    } catch {
      setError('Ошибка соединения')
    } finally {
      setDigits(Array(CODE_LENGTH).fill(''))
      refs.current[0]?.focus()
      setCooldown(RESEND_COOLDOWN)
      setResending(false)
    }
  }

  // ── Masked phone ───────────────────────────────────────────────────────────

  const maskedPhone = phone
    ? `${phone.slice(0, 4)} (***) ***-${phone.slice(-4)}`
    : ''

  // ── UI ─────────────────────────────────────────────────────────────────────

  return (
    <div className="w-full max-w-sm">
      <div className="rounded-2xl border border-slate-100 bg-white px-8 py-10 shadow-xl shadow-slate-200/60">

        <div className="mb-6 flex justify-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50">
            <ShieldCheck className="h-7 w-7 text-[#2563EB]" />
          </div>
        </div>

        <h1 className="mb-2 text-center text-2xl font-extrabold tracking-tight text-slate-900">
          Введите код из SMS
        </h1>
        <p className="mb-8 text-center text-sm text-slate-500">
          Мы отправили 6-значный код на{' '}
          <span className="font-semibold text-slate-700">{maskedPhone}</span>
        </p>

        {/* 6-box OTP input */}
        <div
          className="mb-5 flex justify-center gap-2"
          role="group"
          aria-label="Код подтверждения"
        >
          {digits.map((digit, i) => (
            <input
              key={i}
              ref={(el) => { refs.current[i] = el }}
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={digit}
              disabled={loading}
              onChange={(e) => handleChange(i, e.target.value)}
              onKeyDown={(e) => handleKeyDown(i, e)}
              onFocus={(e) => e.target.select()}
              aria-label={`Цифра ${i + 1}`}
              className={[
                'h-12 w-10 rounded-xl border text-center text-xl font-bold',
                'text-slate-900 outline-none transition-all',
                'focus:ring-2 focus:ring-[#2563EB]/30 focus:border-[#2563EB]',
                loading
                  ? 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400'
                  : error
                  ? 'border-red-400 bg-red-50/40'
                  : digit
                  ? 'border-[#2563EB] bg-blue-50'
                  : 'border-slate-200 bg-slate-50',
              ].join(' ')}
            />
          ))}
        </div>

        {/* Error */}
        {error && (
          <p role="alert" className="mb-4 text-center text-sm text-red-500">
            {error}
          </p>
        )}

        {/* Loading indicator */}
        {loading && (
          <div className="mb-4 flex items-center justify-center gap-2 text-sm text-slate-500">
            <Loader2 className="h-4 w-4 animate-spin" />
            Проверяем код…
          </div>
        )}

        {/* Resend */}
        <div className="flex items-center justify-center gap-1.5 text-sm">
          <span className="text-slate-400">Не пришёл SMS?</span>
          <button
            onClick={handleResend}
            disabled={cooldown > 0 || resending || loading}
            className={[
              'inline-flex items-center gap-1 font-semibold transition-colors',
              cooldown > 0 || loading
                ? 'cursor-default text-slate-300'
                : 'text-[#2563EB] hover:text-blue-700',
            ].join(' ')}
          >
            {resending
              ? <Loader2 className="h-3 w-3 animate-spin" />
              : <RotateCcw className="h-3 w-3" />
            }
            {cooldown > 0 ? `Повторить через ${cooldown}с` : 'Отправить снова'}
          </button>
        </div>
      </div>

      <div className="mt-6 flex justify-center">
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-sm text-slate-400 transition-colors hover:text-slate-600"
        >
          <ArrowLeft className="h-4 w-4" />
          Изменить номер
        </Link>
      </div>
    </div>
  )
}

export default function VerifyPage() {
  return (
    <Suspense fallback={<div className="h-96 w-full max-w-sm animate-pulse rounded-2xl bg-slate-100" />}>
      <VerifyForm />
    </Suspense>
  )
}
