'use client'

import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Phone, ArrowRight, Loader2 } from 'lucide-react'
import { formatPhoneInput, toE164 } from '@/lib/phone'

export default function LoginPage() {
  const router = useRouter()
  const inputRef = useRef<HTMLInputElement>(null)

  const [display, setDisplay] = useState('+7 ')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  // ── Phone input ────────────────────────────────────────────────────────────

  function handlePhoneChange(e: React.ChangeEvent<HTMLInputElement>) {
    const raw = e.target.value
    if (!raw.startsWith('+7')) {
      setDisplay('+7 ')
      return
    }
    setDisplay(formatPhoneInput(raw))
    setError('')
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    const pos = (e.target as HTMLInputElement).selectionStart ?? 0
    if ((e.key === 'Backspace' || e.key === 'Delete') && pos <= 3) {
      e.preventDefault()
    }
  }

  // ── Submit ─────────────────────────────────────────────────────────────────

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    const e164 = toE164(display)
    if (!e164) {
      setError('Введите полный номер: +7 и 10 цифр')
      return
    }

    setLoading(true)

    try {
      const res = await fetch('/api/auth/send-sms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: e164 }),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error ?? 'Не удалось отправить SMS')
        return
      }

      // Dev: show code in console if returned
      if (data.__dev_code) {
        console.info(`[DEV] OTP code: ${data.__dev_code}`)
      }

      router.push(`/verify?phone=${encodeURIComponent(e164)}`)
    } catch {
      setError('Ошибка соединения. Проверьте интернет и попробуйте снова.')
    } finally {
      setLoading(false)
    }
  }

  const isComplete = toE164(display) !== null

  // ── UI ─────────────────────────────────────────────────────────────────────

  return (
    <div className="w-full max-w-sm">
      <div className="rounded-2xl border border-slate-100 bg-white px-8 py-10 shadow-xl shadow-slate-200/60">

        <div className="mb-6 flex justify-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50">
            <Phone className="h-7 w-7 text-[#2563EB]" />
          </div>
        </div>

        <h1 className="mb-2 text-center text-2xl font-extrabold tracking-tight text-slate-900">
          Войти в Flatsharing
        </h1>
        <p className="mb-8 text-center text-sm text-slate-500">
          Введите номер — пришлём код подтверждения по SMS
        </p>

        <form onSubmit={handleSubmit} noValidate>
          <div className="mb-4">
            <label
              htmlFor="phone"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-widest text-slate-500"
            >
              Номер телефона
            </label>
            <input
              ref={inputRef}
              id="phone"
              type="tel"
              inputMode="numeric"
              autoComplete="tel"
              value={display}
              onChange={handlePhoneChange}
              onKeyDown={handleKeyDown}
              placeholder="+7 (916) 123-45-67"
              aria-invalid={!!error}
              aria-describedby={error ? 'phone-error' : undefined}
              className={[
                'w-full rounded-xl border px-4 py-3.5 text-base font-medium',
                'text-slate-900 placeholder:text-slate-300 outline-none transition-all',
                'focus:ring-2 focus:ring-[#2563EB]/30 focus:border-[#2563EB]',
                error
                  ? 'border-red-400 bg-red-50/40'
                  : 'border-slate-200 bg-slate-50 hover:border-slate-300',
              ].join(' ')}
            />
            {error && (
              <p id="phone-error" role="alert" className="mt-2 text-sm text-red-500">
                {error}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={!isComplete || loading}
            className={[
              'mt-2 flex w-full items-center justify-center gap-2 rounded-xl px-6 py-3.5',
              'text-base font-semibold text-white transition-all active:scale-[0.98]',
              isComplete && !loading
                ? 'bg-[#2563EB] shadow-lg shadow-blue-500/25 hover:bg-blue-700 hover:shadow-blue-500/40'
                : 'cursor-not-allowed bg-slate-200 shadow-none',
            ].join(' ')}
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Отправляем SMS…
              </>
            ) : (
              <>
                Получить код
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-slate-400">
          Продолжая, вы соглашаетесь с{' '}
          <Link href="/privacy" className="underline underline-offset-2 hover:text-slate-600">
            политикой конфиденциальности
          </Link>
        </p>
      </div>

      <p className="mt-6 text-center text-sm text-slate-400">
        Впервые здесь?{' '}
        <span className="font-medium text-slate-600">Аккаунт создаётся автоматически</span>
      </p>
    </div>
  )
}
