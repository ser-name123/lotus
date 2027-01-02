export interface NotificationEmailPayload {
  to?: string
  subject: string
  customerName: string
  heading: string
  orderRef?: string
  summaryLines: string[]
  notifyTeam?: boolean
}

/**
 * Triggers `/api/send-email` (Google Workspace SMTP via `services@lotusveda.in`).
 * Fails silently if SMTP_PASS is not yet configured so user checkout never blocks.
 */
export async function sendNotificationEmail(
  payload: NotificationEmailPayload,
): Promise<void> {
  try {
    await fetch('/api/send-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
  } catch {
    // Non-blocking notification
  }
}
