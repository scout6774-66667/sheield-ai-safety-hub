/**
 * Email Service for SHEield AI
 * Focuses on Resend for newsletter double opt-in and safety communications.
 */

export interface SendEmailOptions {
  to: string;
  subject: string;
  html: string;
  text: string;
}

export interface SendEmailResult {
  sent: boolean;
  provider: "resend" | "sendgrid" | "none";
  id?: string;
  error?: string;
  statusCode?: number;
}

export function isEmailProviderConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY || process.env.SENDGRID_API_KEY);
}

export function getNewsletterSender(): string {
  if (process.env.NEWSLETTER_FROM_EMAIL) {
    return process.env.NEWSLETTER_FROM_EMAIL.trim();
  }
  if (process.env.EMAIL_FROM) {
    return process.env.EMAIL_FROM.trim();
  }
  // Default to Resend verified test sender for dev, or custom domain for production
  if (process.env.NODE_ENV === "production") {
    return "SHEield AI <newsletter@sheield.ai>";
  }
  return "SHEield AI <onboarding@resend.dev>";
}

/**
 * Dispatches an email via Resend (or SendGrid fallback if configured)
 * Includes explicit 8-second timeout, status code parsing, and sanitized error reporting.
 */
export async function sendEmail(options: SendEmailOptions): Promise<SendEmailResult> {
  const from = getNewsletterSender();
  const resendApiKey = process.env.RESEND_API_KEY?.trim();
  const sendgridApiKey = process.env.SENDGRID_API_KEY?.trim();

  if (resendApiKey) {
    try {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from,
          to: [options.to],
          subject: options.subject,
          html: options.html,
          text: options.text,
        }),
        signal: AbortSignal.timeout(8000), // 8-second timeout guard
      });

      if (!response.ok) {
        let errorDetails = `HTTP ${response.status}`;
        try {
          const errJson = (await response.json()) as { message?: string; name?: string };
          errorDetails = errJson.message
            ? `${errJson.name || "Error"}: ${errJson.message}`
            : errorDetails;
        } catch {
          const errText = await response.text();
          if (errText) errorDetails = errText.slice(0, 200);
        }

        console.error(`[Email:Resend] Dispatch failed (${response.status}):`, errorDetails);
        return {
          sent: false,
          provider: "resend",
          statusCode: response.status,
          error: `Resend error: ${errorDetails}`,
        };
      }

      const data = (await response.json()) as { id?: string };
      return {
        sent: true,
        provider: "resend",
        id: data.id,
        statusCode: response.status,
      };
    } catch (err: unknown) {
      const isTimeout = err instanceof Error && err.name === "TimeoutError";
      const errorMsg = isTimeout
        ? "Resend API connection timed out after 8 seconds"
        : err instanceof Error
          ? err.message
          : String(err);

      console.error("[Email:Resend] Transport error:", errorMsg);
      return {
        sent: false,
        provider: "resend",
        error: errorMsg,
      };
    }
  }

  if (sendgridApiKey) {
    try {
      const response = await fetch("https://api.sendgrid.com/v3/mail/send", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${sendgridApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          personalizations: [{ to: [{ email: options.to }] }],
          from: { email: from.includes("<") ? from.replace(/.*<([^>]+)>.*/, "$1") : from },
          subject: options.subject,
          content: [
            { type: "text/plain", value: options.text },
            { type: "text/html", value: options.html },
          ],
        }),
        signal: AbortSignal.timeout(8000),
      });

      if (!response.ok) {
        const errorText = await response.text();
        return {
          sent: false,
          provider: "sendgrid",
          statusCode: response.status,
          error: `SendGrid error: ${response.status} ${errorText.slice(0, 200)}`,
        };
      }

      return {
        sent: true,
        provider: "sendgrid",
        statusCode: response.status,
      };
    } catch (err) {
      return {
        sent: false,
        provider: "sendgrid",
        error: err instanceof Error ? err.message : String(err),
      };
    }
  }

  // Development / Mock mode
  if (process.env.NODE_ENV !== "production") {
    console.info(`[Email (Unconfigured)] Intended recipient: ${options.to}`);
    console.info(`[Email (Unconfigured)] Subject: ${options.subject}`);
  }

  return {
    sent: false,
    provider: "none",
  };
}

export function renderConfirmationEmail({
  confirmationUrl,
  unsubscribeUrl,
}: {
  confirmationUrl: string;
  unsubscribeUrl: string;
}): { html: string; text: string; subject: string } {
  const subject = "Confirm your subscription to SHEield AI Safety Updates";

  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>${subject}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #FAF6F0; color: #2D1527; margin: 0; padding: 24px; }
    .container { max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 16px; padding: 36px; border: 1px solid rgba(92, 33, 74, 0.1); }
    .header { text-align: center; margin-bottom: 24px; }
    .logo-text { font-size: 24px; font-weight: bold; color: #5C214A; letter-spacing: -0.5px; }
    .btn { display: inline-block; background: #5C214A; color: #ffffff !important; padding: 14px 28px; border-radius: 9999px; text-decoration: none; font-weight: 600; margin: 24px 0; }
    .footer { margin-top: 32px; font-size: 12px; color: #7B3763; border-top: 1px solid #FAF6F0; padding-top: 16px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div class="logo-text">SHEield AI</div>
      <p style="color: #6F2C5A; margin-top: 4px;">Women's Safety Intelligence & Community</p>
    </div>
    <h2>Confirm your newsletter subscription</h2>
    <p>Thank you for requesting to subscribe to SHEield AI safety updates, monthly advisories, and community stories.</p>
    <p>Please click the button below within 24 hours to confirm your subscription:</p>
    <p style="text-align: center;">
      <a href="${confirmationUrl}" class="btn">Confirm Subscription</a>
    </p>
    <p style="font-size: 13px; color: #6F2C5A;">Or copy and paste this link into your browser:<br /><a href="${confirmationUrl}">${confirmationUrl}</a></p>
    <div class="footer">
      <p>If you did not request this subscription, you can safely ignore this email.</p>
      <p>To unsubscribe in the future, you can use: <a href="${unsubscribeUrl}">Unsubscribe</a></p>
    </div>
  </div>
</body>
</html>
  `.trim();

  const text = `
SHEield AI - Women's Safety Intelligence & Community

Confirm your newsletter subscription

Thank you for requesting to subscribe to SHEield AI safety updates.
Please click the link below within 24 hours to confirm your subscription:

${confirmationUrl}

If you did not request this, you can safely ignore this email.
Unsubscribe link: ${unsubscribeUrl}
  `.trim();

  return { subject, html, text };
}
