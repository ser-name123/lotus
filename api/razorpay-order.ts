interface ApiRequest {
  method?: string
  body?: {
    amountInr?: number
    receipt?: string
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

  // If secret is not configured yet, allow seamless Key-ID-only client checkout
  if (!keyId || !keySecret) {
    return res.status(200).json({ mode: 'client_only' })
  }

  const amountInr = Number(req.body?.amountInr ?? 0)
  if (!Number.isFinite(amountInr) || amountInr <= 0) {
    return res.status(400).json({ error: 'Invalid amount' })
  }

  try {
    const auth = Buffer.from(`${keyId}:${keySecret}`).toString('base64')
    const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${auth}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: Math.round(amountInr * 100),
        currency: 'INR',
        receipt: (req.body?.receipt || `lv_${Date.now()}`).slice(0, 40),
        notes: req.body?.notes ?? {},
      }),
    })

    const data = (await rzpRes.json()) as { id?: string; error?: { description?: string } }
    if (!rzpRes.ok || !data.id) {
      return res.status(502).json({
        error: data.error?.description || 'Failed to create Razorpay order',
      })
    }

    return res.status(200).json({ orderId: data.id, mode: 'verified_order' })
  } catch {
    return res.status(500).json({ error: 'Razorpay order request failed' })
  }
}
