// services/emailService.ts
// Phase 10A — Production Email Service (Brevo Transactional REST API)
// Sends transactional emails via Brevo in production (or when BREVO_API_KEY is set),
// with a safe console fallback in development/test when no API key is configured.

import { env, getEmailConfig } from "@lib/env";

const BREVO_API_URL = "https://api.brevo.com/v3/smtp/email";
const EMAIL_REQUEST_TIMEOUT_MS = 10_000;

export interface EmailPayload {
  to: string;
  toName?: string;
  subject: string;
  html: string;
  text: string;
}

export interface EmailSendResult {
  sent: boolean;
  provider: "brevo" | "console";
  messageId?: string;
}

export class EmailDeliveryError extends Error {
  public readonly provider: string;
  public readonly statusCode?: number;

  constructor(message: string, provider = "brevo", statusCode?: number) {
    super(message);
    this.name = "EmailDeliveryError";
    this.provider = provider;
    this.statusCode = statusCode;
  }
}

interface BrevoSuccessResponse {
  messageId?: string;
}

interface BrevoErrorResponse {
  code?: string;
  message?: string;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Parses either "Display Name <email@domain.com>" or "email@domain.com"
 * into Brevo's required `{ name, email }` sender object.
 */
function parseSender(rawFrom: string, defaultName: string): { name: string; email: string } {
  const match = rawFrom.match(/^(?:"?([^"<]+?)"?\s*)?<([^>]+)>$/);
  if (match && match[2]) {
    const parsedName = match[1]?.trim();
    return {
      name: parsedName || defaultName,
      email: match[2].trim(),
    };
  }
  return {
    name: defaultName,
    email: rawFrom.trim(),
  };
}

class EmailServiceImpl {
  private get appName(): string {
    return process.env.NEXT_PUBLIC_APP_NAME || env.NEXT_PUBLIC_APP_NAME || "Food Analyst Forum";
  }

  private get appUrl(): string {
    return process.env.NEXT_PUBLIC_APP_URL || env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  }

  /**
   * Core email delivery via Brevo Transactional Email REST API (zero extra dependencies).
   * Falls back to console logging in development/test when BREVO_API_KEY is unset.
   */
  private async send(payload: EmailPayload): Promise<EmailSendResult> {
    const config = getEmailConfig();

    if (!config.apiKey) {
      if (config.nodeEnv === "development" || config.nodeEnv === "test") {
        console.warn("[EmailService] BREVO_API_KEY not set; skipping send in", config.nodeEnv, {
          to: payload.to,
          subject: payload.subject,
        });
        return { sent: false, provider: "console" };
      }

      throw new EmailDeliveryError(
        "BREVO_API_KEY is not configured for production email delivery.",
        "brevo",
      );
    }

    const sender = parseSender(config.from, this.appName);
    const recipient: { email: string; name?: string } = { email: payload.to };
    if (payload.toName) {
      recipient.name = payload.toName;
    }

    const requestBody: Record<string, unknown> = {
      sender,
      to: [recipient],
      subject: payload.subject,
      htmlContent: payload.html,
      textContent: payload.text,
    };

    if (config.replyTo) {
      requestBody.replyTo = { email: config.replyTo };
    }

    let response: Response;
    try {
      response = await fetch(BREVO_API_URL, {
        method: "POST",
        headers: {
          "api-key": config.apiKey,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(requestBody),
        signal: AbortSignal.timeout(EMAIL_REQUEST_TIMEOUT_MS),
      });
    } catch (err: unknown) {
      const reason = err instanceof Error ? err.message : "Network error";
      throw new EmailDeliveryError(`Failed to reach Brevo API: ${reason}`, "brevo");
    }

    if (!response.ok) {
      let errorMessage = `Brevo API returned HTTP ${response.status}`;
      try {
        const errorBody = (await response.json()) as BrevoErrorResponse;
        if (errorBody?.message) {
          errorMessage = errorBody.message;
        }
      } catch {
        // Ignore JSON parse error on non-JSON error responses
      }
      throw new EmailDeliveryError(errorMessage, "brevo", response.status);
    }

    let messageId: string | undefined;
    try {
      const data = (await response.json()) as BrevoSuccessResponse;
      messageId = data?.messageId;
    } catch {
      // Response succeeded even if body was empty
    }

    return {
      sent: true,
      provider: "brevo",
      messageId,
    };
  }

  /**
   * Send invitation email to approved applicant.
   * The raw token is embedded in the link — it is NOT stored in the DB.
   */
  async sendInvitationEmail(params: {
    to: string;
    name: string;
    rawToken: string;
    assignedRole: string;
    expiresAt: Date;
  }): Promise<EmailSendResult> {
    const { to, name, rawToken, assignedRole, expiresAt } = params;
    const acceptUrl = `${this.appUrl}/accept-invite?token=${encodeURIComponent(rawToken)}`;
    const expireDate = expiresAt.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    const safeName = escapeHtml(name);
    const safeRole = escapeHtml(assignedRole);
    const safeAppName = escapeHtml(this.appName);
    const safeAppUrl = escapeHtml(this.appUrl);
    const safeAcceptUrl = escapeHtml(acceptUrl);
    const safeExpireDate = escapeHtml(expireDate);

    return this.send({
      to,
      toName: name,
      subject: `You're invited to join ${this.appName}`,
      html: `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><title>Your Invitation to ${safeAppName}</title></head>
<body style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px;background:#f9fafb;">
  <div style="background:#0a2a4a;border-radius:12px 12px 0 0;padding:32px 40px;text-align:center;">
    <h1 style="color:#fff;margin:0;font-size:24px;">🧪 ${safeAppName}</h1>
    <p style="color:#4a9d23;margin:8px 0 0;font-size:14px;">Connect · Learn · Share · Grow</p>
  </div>
  <div style="background:#fff;border-radius:0 0 12px 12px;padding:40px;border:1px solid #e5e7eb;border-top:none;">
    <h2 style="color:#0a2a4a;margin-top:0;">Welcome, ${safeName}!</h2>
    <p style="color:#374151;line-height:1.6;">
      Your application to join <strong>${safeAppName}</strong> has been reviewed and approved.
      You have been assigned the role of <strong>${safeRole}</strong>.
    </p>
    <p style="color:#374151;line-height:1.6;">
      Click the button below to create your account and join our community of food analysts,
      laboratory professionals, and industry experts.
    </p>
    <div style="text-align:center;margin:32px 0;">
      <a href="${safeAcceptUrl}"
         style="background:#4a9d23;color:#fff;padding:14px 32px;border-radius:8px;
                text-decoration:none;font-weight:bold;font-size:16px;display:inline-block;">
        Accept Invitation
      </a>
    </div>
    <p style="color:#6b7280;font-size:13px;line-height:1.6;">
      This invitation expires on <strong>${safeExpireDate}</strong>. After that date, the link
      will no longer be valid. If you need a new invitation, please contact the FAF team.
    </p>
    <hr style="border:none;border-top:1px solid #e5e7eb;margin:24px 0;">
    <p style="color:#9ca3af;font-size:12px;text-align:center;">
      If you did not request this invitation, please ignore this email.<br>
      ${safeAppName} · <a href="${safeAppUrl}" style="color:#4a9d23;">${safeAppUrl}</a>
    </p>
  </div>
</body>
</html>`,
      text: `
Welcome to ${this.appName}, ${name}!

Your application has been approved. Your assigned role is: ${assignedRole}.

Accept your invitation here:
${acceptUrl}

This link expires on ${expireDate}.

If you did not request this invitation, please ignore this email.
      `.trim(),
    });
  }

  /** Confirmation email to applicant after submission */
  async sendRequestReceivedEmail(params: {
    to: string;
    name: string;
  }): Promise<EmailSendResult> {
    const { to, name } = params;
    const safeName = escapeHtml(name);
    const safeAppName = escapeHtml(this.appName);

    return this.send({
      to,
      toName: name,
      subject: `Your invitation request has been received — ${this.appName}`,
      html: `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px;background:#f9fafb;">
  <div style="background:#0a2a4a;border-radius:12px 12px 0 0;padding:32px 40px;text-align:center;">
    <h1 style="color:#fff;margin:0;font-size:24px;">🧪 ${safeAppName}</h1>
  </div>
  <div style="background:#fff;border-radius:0 0 12px 12px;padding:40px;border:1px solid #e5e7eb;border-top:none;">
    <h2 style="color:#0a2a4a;margin-top:0;">Request Received, ${safeName}!</h2>
    <p style="color:#374151;line-height:1.6;">
      Thank you for applying to join <strong>${safeAppName}</strong>. We have received your
      invitation request and our team will review it shortly.
    </p>
    <p style="color:#374151;line-height:1.6;">
      FAF is a curated professional community. Your request will be reviewed carefully.
      If approved, you will receive a secure invitation link at this email address.
    </p>
    <p style="color:#6b7280;font-size:13px;">
      Please note: We cannot guarantee approval or provide a specific timeline.
    </p>
  </div>
</body>
</html>`,
      text: `
Thank you for applying to ${this.appName}, ${name}!

We have received your invitation request. Our team will review it and if approved,
you will receive a secure invitation link at this email.

FAF is a curated professional community.
      `.trim(),
    });
  }
}

export const EmailService = new EmailServiceImpl();
