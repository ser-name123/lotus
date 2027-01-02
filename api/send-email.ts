import nodemailer from 'nodemailer'

interface EmailRequest {
  method?: string
  body?: {
    to?: string
    subject?: string
    customerName?: string
    heading?: string
    summaryLines?: string[]
    orderRef?: string
    notifyTeam?: boolean
    teamRecipients?: string[]
  }
}

interface EmailResponse {
  status: (code: number) => { json: (data: unknown) => void }
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function buildEmailHtml(params: {
  heading: string
  customerName: string
  orderRef?: string
  summaryLines: string[]
  isTeamCopy?: boolean
}) {
  const rows = params.summaryLines
    .map(
      (line) =>
        `<p style="margin:0 0 8px;font-size:14px;line-height:1.6;color:#111111;">${escapeHtml(line)}</p>`,
    )
    .join('')

  return `<!doctype html>
<html>
  <body style="margin:0;padding:32px 16px;background:#ffffff;font-family:Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;color:#000000;">
    <div style="max-width:560px;margin:0 auto;border:1px solid #e5e5e5;padding:32px;">
      <p style="margin:0 0 4px;font-size:11px;letter-spacing:0.14em;color:#555555;">LOTUS VEDA · JAIPUR</p>
      <h1 style="margin:0 0 20px;font-size:20px;font-weight:400;letter-spacing:0.04em;color:#000000;">${escapeHtml(params.heading)}</h1>
      ${
        params.orderRef
          ? `<p style="margin:0 0 18px;padding:10px 14px;border:1px solid #000000;font-size:12px;letter-spacing:0.08em;">REFERENCE: <strong>${escapeHtml(params.orderRef)}</strong></p>`
          : ''
      }
      <p style="margin:0 0 14px;font-size:14px;line-height:1.6;">${
        params.isTeamCopy
          ? `New submission received from <strong>${escapeHtml(params.customerName)}</strong>:`
          : `Dear ${escapeHtml(params.customerName)},`
      }</p>
      ${rows}
      <hr style="border:none;border-top:1px solid #e5e5e5;margin:24px 0 16px;" />
      <p style="margin:0;font-size:12px;color:#555555;line-height:1.6;">
        Lotus Veda Flagship Store · 3rd Floor, KK Square 2, Prithviraj Rd, C Scheme, Jaipur<br/>
        services@lotusveda.in · +91 9116618671
      </p>
    </div>
  </body>
</html>`
}

export default async function handler(req: EmailRequest, res: EmailResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const smtpUser = process.env.SMTP_USER || 'services@lotusveda.in'
  const smtpPass = process.env.SMTP_PASS || ''

  if (!smtpPass) {
    return res.status(200).json({
      sent: false,
      mode: 'smtp_not_configured',
      message: 'Add SMTP_USER and SMTP_PASS (Google App Password) in Vercel Environment Variables to activate email delivery.',
    })
  }

  const to = (req.body?.to || '').trim()
  const subject = (req.body?.subject || 'Lotus Veda Confirmation').trim()
  const customerName = (req.body?.customerName || 'Guest').trim()
  const heading = (req.body?.heading || subject).trim()
  const summaryLines = Array.isArray(req.body?.summaryLines)
    ? req.body!.summaryLines.map(String)
    : []
  const orderRef = req.body?.orderRef?.trim()
  const notifyTeam = req.body?.notifyTeam !== false
  const rawTeam = Array.isArray(req.body?.teamRecipients)
    ? req.body!.teamRecipients.map((e) => String(e).trim()).filter(Boolean)
    : []
  const teamRecipients = Array.from(
    new Set(rawTeam.length > 0 ? rawTeam : [smtpUser]),
  )

  try {
    const transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    })

    const jobs: Promise<unknown>[] = []

    if (to) {
      jobs.push(
        transporter.sendMail({
          from: `Lotus Veda <${smtpUser}>`,
          to,
          replyTo: smtpUser,
          subject,
          html: buildEmailHtml({
            heading,
            customerName,
            orderRef,
            summaryLines,
            isTeamCopy: false,
          }),
        }),
      )
    }

    if (notifyTeam && teamRecipients.length > 0) {
      jobs.push(
        transporter.sendMail({
          from: `Lotus Veda Website <${smtpUser}>`,
          to: teamRecipients.join(', '),
          replyTo: to || smtpUser,
          subject: `[LV Team] ${subject}`,
          html: buildEmailHtml({
            heading,
            customerName,
            orderRef,
            summaryLines: [
              ...(to ? [`Customer Email: ${to}`] : []),
              ...summaryLines,
            ],
            isTeamCopy: true,
          }),
        }),
      )
    }

    await Promise.all(jobs)
    return res.status(200).json({ sent: true, from: smtpUser })
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Email send failed'
    return res.status(500).json({ sent: false, error: msg })
  }
}
