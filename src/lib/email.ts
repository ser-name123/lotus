import { fetchSiteSettings } from './db'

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
 * Automatically fetches all Admin-configured receiver emails from `site_settings.notification_emails`
 * and sends team notifications to every added receiver email.
 */
export async function sendNotificationEmail(
  payload: NotificationEmailPayload,
): Promise<void> {
  try {
    const settings = await fetchSiteSettings().catch(() => null)
    const teamRecipients =
      settings?.notification_emails && settings.notification_emails.length > 0
        ? settings.notification_emails
        : ['services@lotusveda.in']

    await fetch('/api/send-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...payload,
        teamRecipients,
      }),
    })
  } catch {
    // Non-blocking notification
  }
}
