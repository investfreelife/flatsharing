import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { toE164 } from '@/lib/phone'

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null)
    const { phone, code } = body ?? {}

    if (!phone || !code) {
      return NextResponse.json(
        { error: 'Укажите номер телефона и код' },
        { status: 400 }
      )
    }

    const e164 = toE164(phone)
    if (!e164 || typeof code !== 'string' || !/^\d{6}$/.test(code)) {
      return NextResponse.json(
        { error: 'Неверные данные запроса' },
        { status: 400 }
      )
    }

    const supabase = createAdminClient()

    // ── Verify OTP ─────────────────────────────────────────────────────────────
    const { data: otp, error: otpError } = await supabase
      .from('otp_codes')
      .select('id, expires_at')
      .eq('phone', e164)
      .eq('code', code)
      .eq('used', false)
      .gt('expires_at', new Date().toISOString())
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle()

    if (otpError || !otp) {
      return NextResponse.json(
        { error: 'Неверный или истёкший код. Запросите новый и попробуйте снова.' },
        { status: 400 }
      )
    }

    // Mark code as used immediately to prevent replay attacks
    await supabase.from('otp_codes').update({ used: true }).eq('id', otp.id)

    // ── Find or create Supabase auth user ──────────────────────────────────────
    // We use a deterministic synthetic email as the Supabase identity.
    // The user never sees this — phone is the real identifier stored in users table.
    const syntheticEmail = `${e164.replace('+', '')}@sms.flatsharing.app`

    // Look up existing user via our users table (fast indexed lookup)
    const { data: existingProfile } = await supabase
      .from('users')
      .select('id')
      .eq('phone', e164)
      .maybeSingle()

    let authUserId: string

    if (existingProfile) {
      authUserId = existingProfile.id
    } else {
      // First time this phone logs in — create Supabase auth user
      const { data: created, error: createError } = await supabase.auth.admin.createUser({
        email: syntheticEmail,
        email_confirm: true,
        phone: e164,
        phone_confirm: true,
        user_metadata: { phone: e164 },
      })

      if (createError || !created.user) {
        console.error('[verify-sms] createUser error:', createError)
        return NextResponse.json(
          { error: 'Ошибка создания аккаунта. Попробуйте снова.' },
          { status: 500 }
        )
      }

      authUserId = created.user.id

      // Insert profile into our users table
      const { error: profileError } = await supabase
        .from('users')
        .insert({
          id: authUserId,
          phone: e164,
          is_phone_verified: true,
        })

      if (profileError) {
        // Non-fatal: profile insert failure shouldn't block login
        console.error('[verify-sms] users insert error:', profileError)
      }
    }

    // ── Generate a magic-link token for client-side session creation ───────────
    // generateLink returns an action_link URL whose `token` query param is the
    // token_hash the browser client can exchange for a real session via verifyOtp.
    const { data: linkData, error: linkError } = await supabase.auth.admin.generateLink({
      type: 'magiclink',
      email: syntheticEmail,
    })

    if (linkError || !linkData?.properties?.action_link) {
      console.error('[verify-sms] generateLink error:', linkError)
      return NextResponse.json(
        { error: 'Ошибка создания сессии. Попробуйте снова.' },
        { status: 500 }
      )
    }

    // Extract token_hash from the Supabase verification URL
    const actionUrl = new URL(linkData.properties.action_link)
    const tokenHash = actionUrl.searchParams.get('token')

    if (!tokenHash) {
      console.error('[verify-sms] No token in action_link:', linkData.properties.action_link)
      return NextResponse.json(
        { error: 'Ошибка создания сессии. Попробуйте снова.' },
        { status: 500 }
      )
    }

    return NextResponse.json({ tokenHash, type: 'magiclink' })
  } catch (err) {
    console.error('[verify-sms] Unexpected error:', err)
    return NextResponse.json(
      { error: 'Внутренняя ошибка сервера' },
      { status: 500 }
    )
  }
}
