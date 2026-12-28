import { createHash } from 'node:crypto'
import { NextResponse } from 'next/server'
import { recordAttempt } from '@/lib/studio/identity-store'

export const runtime = 'nodejs'

const MAX_BODY_BYTES = 24 * 1024
const recipient = 'hey@neuvohaus.com'
const sender = 'Neuvo Haus Website <website@notify.neuvohaus.com>'

const error = (code: string, status: number, headers?: HeadersInit) =>
  NextResponse.json({ error: code }, { status, headers })

async function readSubmission(request: Request) {
  const reader = request.body?.getReader()
  if (!reader) return null

  const decoder = new TextDecoder('utf-8', { fatal: true })
  let body = ''
  let bytes = 0
  try {
    for (;;) {
      const { value, done } = await reader.read()
      if (done) break
      bytes += value.byteLength
      if (bytes > MAX_BODY_BYTES) {
        await reader.cancel()
        return null
      }
      body += decoder.decode(value, { stream: true })
    }
    return JSON.parse(body + decoder.decode()) as Record<string, unknown> | null
  } catch {
    return null
  } finally {
    reader.releaseLock()
  }
}

export async function POST(request: Request) {
  if (request.headers.get('origin') !== new URL(request.url).origin) {
    return error('forbidden', 403)
  }
  if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get('content-type') ?? '')) {
    return error('invalid', 415)
  }
  if (Number(request.headers.get('content-length')) > MAX_BODY_BYTES) {
    return error('invalid', 413)
  }

  const body = await readSubmission(request)
  if (!body || typeof body !== 'object') return error('invalid', 400)
  if (typeof body.companyWebsite !== 'string' || body.companyWebsite) return error('invalid', 400)

  const { name, email, subject, message, submissionId } = body
  if (
    typeof name !== 'string' || !name.trim() || name.length > 80 || /[\r\n]/.test(name) ||
    typeof email !== 'string' || email.length > 160 || !/^[^\s,;<>@]+@[^\s,;<>@]+\.[^\s,;<>@]+$/.test(email) ||
    typeof subject !== 'string' || !subject.trim() || subject.length > 100 || /[\r\n]/.test(subject) ||
    typeof message !== 'string' || message.trim().length < 10 || message.length > 5000 ||
    typeof submissionId !== 'string' || !/^[0-9a-f-]{36}$/i.test(submissionId)
  ) return error('invalid', 400)

  const apiKey = process.env.RESEND_API_KEY?.trim()
  if (!apiKey) return error('unavailable', 503)

  // Use the existing shared rate limiter so requests cannot reset the limit by
  // reaching a different server instance. Do not store raw visitor IPs.
  const client = request.headers.get('x-vercel-forwarded-for') ?? 'local'
  const clientKey = createHash('sha256').update(client).digest('hex')
  try {
    if (!await recordAttempt(`contact:${clientKey}`)) {
      return error('limited', 429, { 'Retry-After': '900' })
    }

    const payload = JSON.stringify({
      from: sender,
      to: [recipient],
      reply_to: email,
      subject: `Website enquiry: ${subject.trim()}`,
      text: `Name: ${name.trim()}\nEmail: ${email}\n\n${message.trim()}`,
    })
    // Keep retries safe when delivery was accepted but the response timed out.
    const digest = createHash('sha256').update(submissionId).update(payload).digest('hex')
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'Idempotency-Key': `contact/${digest}`,
      },
      body: payload,
      signal: AbortSignal.timeout(10_000),
    })
    if (!response.ok) {
      console.error('Contact email was rejected by the provider', response.status)
      return error('delivery', 502)
    }
    const result = await response.json() as { id?: string }
    return result.id ? NextResponse.json({ ok: true }) : error('delivery', 502)
  } catch {
    console.error('Contact email could not be submitted')
    return error('delivery', 502)
  }
}
