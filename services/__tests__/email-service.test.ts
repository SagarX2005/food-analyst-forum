// @vitest-environment node
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { EmailService, EmailDeliveryError } from "../emailService";

describe("EmailService", () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    vi.restoreAllMocks();
    vi.stubEnv("RESEND_API_KEY", undefined);
    vi.stubEnv("EMAIL_FROM", undefined);
    vi.stubEnv("EMAIL_REPLY_TO", undefined);
    vi.stubEnv("NEXT_PUBLIC_APP_URL", "https://faf.example.com");
    vi.stubEnv("NEXT_PUBLIC_APP_NAME", "Food Analyst Forum");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    global.fetch = originalFetch;
  });

  it("falls back to console logging in test/dev when RESEND_API_KEY is unset", async () => {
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

  it("throws EmailDeliveryError in production when RESEND_API_KEY is missing", async () => {
    vi.stubEnv("NODE_ENV", "production");

    await expect(
      EmailService.sendRequestReceivedEmail({
        to: "analyst@example.com",
        name: "Dr. Priya Sharma",
      }),
    ).rejects.toThrow(EmailDeliveryError);
  });

  it("sends invitation email via Resend REST API with escaped HTML and reply_to", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("RESEND_API_KEY", "re_test_12345");
    vi.stubEnv("EMAIL_FROM", "FAF <invites@foodanalystforum.com>");
    vi.stubEnv("EMAIL_REPLY_TO", "support@foodanalystforum.in");

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ id: "email_abc123" }),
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
      provider: "resend",
      messageId: "email_abc123",
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("https://api.resend.com/emails");
    expect(init.method).toBe("POST");
    expect(init.headers).toMatchObject({
      Authorization: "Bearer re_test_12345",
      "Content-Type": "application/json",
    });

    const body = JSON.parse(init.body as string) as {
      from: string;
      to: string[];
      reply_to: string;
      subject: string;
      html: string;
      text: string;
    };
    expect(body.from).toBe("FAF <invites@foodanalystforum.com>");
    expect(body.to).toEqual(["analyst@example.com"]);
    expect(body.reply_to).toBe("support@foodanalystforum.in");
    expect(body.html).toContain("https://faf.example.com/accept-invite?token=raw-token-xyz");
    expect(body.html).not.toContain("<script>");
    expect(body.html).toContain("&lt;script&gt;");
    expect(body.text).toContain("https://faf.example.com/accept-invite?token=raw-token-xyz");
  });

  it("throws EmailDeliveryError with status code when Resend returns an error", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("RESEND_API_KEY", "re_invalid");

    global.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 403,
      json: async () => ({ message: "API key is invalid" }),
    } as Response);

    await expect(
      EmailService.sendRequestReceivedEmail({
        to: "analyst@example.com",
        name: "Dr. Priya Sharma",
      }),
    ).rejects.toMatchObject({
      name: "EmailDeliveryError",
      message: "API key is invalid",
      statusCode: 403,
      provider: "resend",
    });
  });
});
