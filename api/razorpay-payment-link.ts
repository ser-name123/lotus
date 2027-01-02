interface ApiRequest {
  method?: string
  body?: {
    amountInr?: number
    referenceId?: string
    description?: string
    callbackUrl?: string
    customer?: {
      name?: string
      email?: string
      contact?: string
    }
    notes?: Record<string, string>
  }
}

interface ApiResponse {
  status: (code: number) => { json: (data: unknown) => void }
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const keyId =
    process.env.RAZORPAY_KEY_ID || process.env.VITE_RAZORPAY_KEY_ID || ''
  const keySecret = process.env.RAZORPAY_KEY_SECRET || ''

  // If server secret isn't configured yet, gracefully fall back to client checkout
  if (!keyId || !keySecret) {
    return res.status(200).json({ mode: 'client_checkout' })
  }

  const amountInr = Number(req.body?.amountInr ?? 0)
  if (!Number.isFinite(amountInr) || amountInr <= 0) {
    return res.status(400).json({ error: 'Invalid amount' })
  }

  try {
    const auth = Buffer.from(`${keyId}:${keySecret}`).toString('base64')
    const rzpRes = await fetch('https://api.razorpay.com/v1/payment_links', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${auth}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: Math.round(amountInr * 100),
        currency: 'INR',
        accept_partial: false,
        reference_id: (req.body?.referenceId || `lv_${Date.now()}`).slice(0, 40),
        description: (req.body?.description || 'Lotus Veda Order').slice(0, 250),
        customer: {
          name: req.body?.customer?.name || 'Lotus Veda Guest',
          email: req.body?.customer?.email || undefined,
          contact: req.body?.customer?.contact || undefined,
        },
        notify: { sms: true, email: true },
        reminder_enable: false,
        notes: req.body?.notes ?? {},
        callback_url: req.body?.callbackUrl || undefined,
        callback_method: 'get',
      }),
    })

    const data = (await rzpRes.json()) as {
      short_url?: string
      id?: string
      error?: { description?: string }
    }

    if (!rzpRes.ok || !data.short_url) {
      return res.status(502).json({
        error: data.error?.description || 'Failed to create Razorpay payment link',
      })
    }

    return res.status(200).json({
      mode: 'redirect',
      shortUrl: data.short_url,
      paymentLinkId: data.id,
    })
  } catch {
    return res.status(500).json({ error: 'Razorpay payment link request failed' })
  }
}
