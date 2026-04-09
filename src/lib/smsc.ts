/**
 * SMSC.ru SMS gateway client
 * Docs: https://smsc.ru/api/http/
 */

export interface SMSCResponse {
  id?: number
  cnt?: number
  cost?: string
  balance?: string
  error?: string
  error_code?: number
}

export interface SendSMSResult {
  success: boolean
  messageId?: number
  error?: string
  errorCode?: number
}

/**
 * Send an SMS via SMSC.ru HTTP API.
 *
 * @param phone  E.164 format, e.g. +79161234567
 * @param text   Message text (up to 160 chars for a single SMS)
 */
export async function sendSMS(phone: string, text: string): Promise<SendSMSResult> {
  const login = process.env.SMSC_LOGIN
  const password = process.env.SMSC_PASSWORD

  // Dev/test mode: no credentials configured → log and succeed silently
  if (!login || !password) {
    console.warn(`[SMSC] No credentials — SMS to ${phone}: "${text}"`)
    return { success: true }
  }

  const url = new URL('https://smsc.ru/sys/send.php')
  url.searchParams.set('login', login)
  url.searchParams.set('psw', password)
  url.searchParams.set('phones', phone)
  url.searchParams.set('mes', text)
  url.searchParams.set('fmt', '3')       // JSON response
  url.searchParams.set('charset', 'utf-8')
  url.searchParams.set('cost', '0')      // Don't charge test check — remove in prod if needed
  url.searchParams.set('sender', 'Flatsharing') // Optional: pre-approved sender name

  let data: SMSCResponse

  try {
    const res = await fetch(url.toString(), {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(10_000), // 10s timeout
    })

    if (!res.ok) {
      return { success: false, error: `HTTP ${res.status}` }
    }

    data = await res.json()
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Network error'
    console.error('[SMSC] Fetch error:', message)
    return { success: false, error: message }
  }

  if (data.error_code !== undefined) {
    console.error(`[SMSC] Error ${data.error_code}: ${data.error}`)
    return {
      success: false,
      error: smscErrorMessage(data.error_code),
      errorCode: data.error_code,
    }
  }

  return { success: true, messageId: data.id }
}

/** Human-readable Russian error messages for common SMSC error codes */
function smscErrorMessage(code: number): string {
  const errors: Record<number, string> = {
    1:  'Ошибка авторизации SMSC.ru',
    2:  'Неверный номер телефона',
    3:  'Недостаточно средств на балансе',
    4:  'IP-адрес заблокирован SMSC.ru',
    5:  'Неверный формат запроса',
    6:  'Недопустимый статус сообщения',
    7:  'Неверный номер телефона',
    8:  'Слишком много запросов — попробуйте позже',
    9:  'Недопустимый формат сообщения',
  }
  return errors[code] ?? `Ошибка SMSC.ru (код ${code})`
}
