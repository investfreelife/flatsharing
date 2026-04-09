import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { toE164 } from '@/lib/phone'
import { generateOTP, otpExpiresAt } from '@/lib/otp'
import { sendSMS } from '@/lib/smsc'

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null)
    if (!body?.phone) {
      return NextResponse.json(
        { error: 'Укажите номер телефона' },
        { status: 400 }
      )
    }

    const e164 = toE164(body.phone)
    if (!e164) {
      return NextResponse.json(
        { error: 'Неверный формат номера. Используйте формат +7XXXXXXXXXX' },
        { status: 400 }
      )
    }

    const supabase = createAdminClient()

    // ── Rate limiting ──────────────────────────────────────────────────────────
    // Block if an unused, unexpired code was already sent in the last 60 seconds
    const cooldownAt = new Date(Date.now() - 60_000).toISOString()
    const { data: recent } = await supabase
      .from('otp_codes')
      .select('created_at')
      .eq('phone', e164)
      .eq('used', false)
      .gt('expires_at', new Date().toISOString())
      .gt('created_at', cooldownAt)
      .limit(1)
      .maybeSingle()

    if (recent) {
      return NextResponse.json(
        { error: 'Код уже отправлен. Подождите 60 секунд перед повторной отправкой.' },
        { status: 429 }
      )
    }

    // ── Invalidate all previous codes for this phone ───────────────────────────
    await supabase
      .from('otp_codes')
      .update({ used: true })
      .eq('phone', e164)
      .eq('used', false)

    // ── Generate and store new OTP ─────────────────────────────────────────────
    const code = generateOTP()
    const expires_at = otpExpiresAt().toISOString()

    const { error: insertError } = await supabase
      .from('otp_codes')
      .insert({ phone: e164, code, expires_at })

    if (insertError) {
      console.error('[send-sms] DB insert error:', insertError)
      return NextResponse.json(
        { error: 'Внутренняя ошибка сервера. Попробуйте снова.' },
        { status: 500 }
      )
    }

    // ── Send SMS ───────────────────────────────────────────────────────────────
    const message = `Flatsharing: ваш код подтверждения — ${code}. Действителен 5 минут. Не сообщайте код никому.`
    const result = await sendSMS(e164, message)

    if (!result.success) {
      // Roll back the OTP record so user can retry immediately
      await supabase.from('otp_codes').update({ used: true }).eq('phone', e164).eq('code', code)
      console.error('[send-sms] SMS failed:', result.error)
      return NextResponse.json(
        { error: result.error ?? 'Не удалось отправить SMS. Проверьте номер и попробуйте снова.' },
        { status: 502 }
      )
    }

    // In development — surface the code so you can test without a real SIM
    if (process.env.NODE_ENV === 'development') {
      console.info(`[send-sms] DEV code for ${e164}: ${code}`)
      return NextResponse.json({ success: true, __dev_code: code })
    }

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('[send-sms] Unexpected error:', err)
    return NextResponse.json(
      { error: 'Внутренняя ошибка сервера' },
      { status: 500 }
    )
  }
}
