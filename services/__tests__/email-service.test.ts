// @vitest-environment node

import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { EmailService, EmailDeliveryError } from "../emailService";

describe("EmailService (Brevo)", () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
    vi.stubEnv("BREVO_API_KEY", "");
    vi.stubEnv("EMAIL_FROM", "");
    vi.stubEnv("EMAIL_REPLY_TO", "");
    vi.stubEnv("NEXT_PUBLIC_APP_URL", "https://faf.example.com");
    vi.stubEnv("NEXT_PUBLIC_APP_NAME", "Food Analyst Forum");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    global.fetch = originalFetch;
  });

  it("falls back to console logging in test/dev when BREVO_API_KEY is unset", async () => {
    vi.stubEnv("NODE_ENV", "test");
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    const fetchSpy = vi.fn();
    global.fetch = fetchSpy;

    const result = await EmailService.sendRequestReceivedEmail({
      to: "analyst@example.com",
      name: "Dr. Priya Sharma",
    });

    expect(result).toEqual({ sent: false, provider: "console" });
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(warnSpy).toHaveBeenCalled();
  });

  it("throws EmailDeliveryError in production when BREVO_API_KEY is missing", async () => {
    vi.stubEnv("NODE_ENV", "production");

    await expect(
      EmailService.sendRequestReceivedEmail({
        to: "analyst@example.com",
        name: "Dr. Priya Sharma",
      }),
    ).rejects.toThrow(EmailDeliveryError);
  });

  it("sends invitation email via Brevo REST API with parsed sender, escaped HTML, and replyTo", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("BREVO_API_KEY", "xkeysib-test-12345");
    vi.stubEnv("EMAIL_FROM", "FAF Invites <verified@gmail.com>");
    vi.stubEnv("EMAIL_REPLY_TO", "support@foodanalystforum.in");

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 201,
      json: async () => ({ messageId: "<msg-abc123@smtp-relay.mailin.fr>" }),
    } as Response);
    global.fetch = fetchMock;

    const result = await EmailService.sendInvitationEmail({
      to: "analyst@example.com",
      name: 'Dr. <script>alert("xss")</script>',
      rawToken: "raw-token-xyz",
      assignedRole: "User",
      expiresAt: new Date("2026-12-31T00:00:00Z"),
    });

    expect(result).toEqual({
      sent: true,
      provider: "brevo",
      messageId: "<msg-abc123@smtp-relay.mailin.fr>",
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("https://api.brevo.com/v3/smtp/email");
    expect(init.method).toBe("POST");
    expect(init.headers).toMatchObject({
      "api-key": "xkeysib-test-12345",
      "Content-Type": "application/json",
      Accept: "application/json",
    });

    const body = JSON.parse(init.body as string) as {
      sender: { name: string; email: string };
      to: Array<{ email: string; name?: string }>;
      replyTo: { email: string };
      subject: string;
      htmlContent: string;
      textContent: string;
    };
    expect(body.sender).toEqual({ name: "FAF Invites", email: "verified@gmail.com" });
    expect(body.to).toEqual([
      { email: "analyst@example.com", name: 'Dr. <script>alert("xss")</script>' },
    ]);
    expect(body.replyTo).toEqual({ email: "support@foodanalystforum.in" });
    expect(body.htmlContent).toContain("https://faf.example.com/accept-invite?token=raw-token-xyz");
    expect(body.htmlContent).not.toContain("<script>");
    expect(body.htmlContent).toContain("&lt;script&gt;");
    expect(body.textContent).toContain("https://faf.example.com/accept-invite?token=raw-token-xyz");
  });

  it("supports plain email address in EMAIL_FROM without angle brackets", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("BREVO_API_KEY", "xkeysib-test-12345");
    vi.stubEnv("EMAIL_FROM", "verified@gmail.com");

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 201,
      json: async () => ({ messageId: "<msg-plain>" }),
    } as Response);
    global.fetch = fetchMock;

    await EmailService.sendRequestReceivedEmail({
      to: "analyst@example.com",
      name: "Dr. Priya Sharma",
    });

    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    const body = JSON.parse(init.body as string) as {
      sender: { name: string; email: string };
    };
    expect(body.sender).toEqual({ name: "Food Analyst Forum", email: "verified@gmail.com" });
  });

  it("throws EmailDeliveryError with status code when Brevo returns an error", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("BREVO_API_KEY", "xkeysib-invalid");

    global.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 401,
      json: async () => ({ code: "unauthorized", message: "Key not found" }),
    } as Response);

    await expect(
      EmailService.sendRequestReceivedEmail({
        to: "analyst@example.com",
        name: "Dr. Priya Sharma",
      }),
    ).rejects.toMatchObject({
      name: "EmailDeliveryError",
      message: "Key not found",
      statusCode: 401,
      provider: "brevo",
    });
  });
});
