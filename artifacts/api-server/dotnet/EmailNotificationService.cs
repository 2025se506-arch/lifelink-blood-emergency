using System.Net;
using System.Net.Mail;

namespace LifeLink.Api;

public sealed class EmailNotificationService
{
    private readonly ILogger<EmailNotificationService> _logger;

    public EmailNotificationService(ILogger<EmailNotificationService> logger)
    {
        _logger = logger;
    }

    public async Task<bool> SendAsync(string? recipient, string subject, string body, bool isHtml = false)
    {
        if (string.IsNullOrWhiteSpace(recipient)) return false;

        var username = Environment.GetEnvironmentVariable("SMTP_USERNAME");
        var password = Environment.GetEnvironmentVariable("SMTP_PASSWORD");
        var fromEmail = Environment.GetEnvironmentVariable("SMTP_FROM_EMAIL") ?? username;
        var host = Environment.GetEnvironmentVariable("SMTP_HOST") ?? "smtp.gmail.com";
        var port = int.TryParse(Environment.GetEnvironmentVariable("SMTP_PORT"), out var parsedPort)
            ? parsedPort
            : 587;
        var fromName = Environment.GetEnvironmentVariable("SMTP_FROM_NAME") ?? "LifeLink Blood Emergency";

        if (string.IsNullOrWhiteSpace(username) || string.IsNullOrWhiteSpace(password)
            || string.IsNullOrWhiteSpace(fromEmail))
        {
            _logger.LogWarning("SMTP notification skipped because SMTP secrets are not configured.");
            return false;
        }

        try
        {
            using var message = new MailMessage
            {
                From = new MailAddress(fromEmail, fromName),
                Subject = subject,
                Body = body,
                IsBodyHtml = isHtml,
                Priority = MailPriority.Normal,
            };
            message.To.Add(new MailAddress(recipient));
            // Headers that improve inbox placement
            message.Headers.Add("X-Mailer", "LifeLink Notification Service");
            message.Headers.Add("X-Entity-Ref-ID", Guid.NewGuid().ToString());
            message.ReplyToList.Add(new MailAddress(fromEmail, fromName));

            using var client = new SmtpClient(host, port)
            {
                EnableSsl = port == 587 || !string.Equals(Environment.GetEnvironmentVariable("SMTP_SECURE"), "false", StringComparison.OrdinalIgnoreCase),
                Credentials = new NetworkCredential(username, password),
                DeliveryMethod = SmtpDeliveryMethod.Network,
                Timeout = 15000,
            };
            await client.SendMailAsync(message);
            return true;
        }
        catch (Exception exception)
        {
            _logger.LogWarning(exception, "SMTP notification could not be delivered.");
            return false;
        }
    }

    public async Task<bool> SendTicketEmailAsync(
        string? recipient, string ticketCode, string subject,
        string senderName, string messageBody, string ticketUrl, bool isNew)
    {
        var emailSubject = isNew
            ? $"[{ticketCode}] New message: {subject}"
            : $"[{ticketCode}] Re: {subject}";

        var preview = messageBody.Length > 400 ? messageBody[..400] + "…" : messageBody;
        var title = isNew ? $"New message from {senderName}" : $"Reply from {senderName}";

        var html = $"""
            <!DOCTYPE html>
            <html>
            <head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
            <body style="margin:0;padding:24px;background:#f5f3ee;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif">
              <div style="max-width:520px;margin:0 auto;background:#ffffff;border-radius:18px;border:1px solid #e4dfd3;overflow:hidden">
                <div style="background:#14213d;padding:20px 28px;display:flex;align-items:center;gap:12px">
                  <div style="width:38px;height:38px;background:#c91544;border-radius:11px;display:inline-block;line-height:38px;text-align:center;font-weight:700;font-size:15px;color:#fff">LL</div>
                  &nbsp;<span style="color:#ffffff;font-weight:700;font-size:15px">LifeLink Blood Emergency</span>
                </div>
                <div style="padding:30px 28px">
                  <p style="margin:0 0 5px;font-size:10px;font-weight:700;color:#c91544;letter-spacing:.08em;text-transform:uppercase">{ticketCode}</p>
                  <h1 style="margin:0 0 6px;font-size:22px;font-weight:700;color:#14213d;line-height:1.25">{System.Net.WebUtility.HtmlEncode(title)}</h1>
                  <p style="margin:0 0 22px;font-size:13px;color:#778195">{System.Net.WebUtility.HtmlEncode(subject)}</p>
                  <div style="background:#fbfaf6;border:1px solid #e4dfd3;border-radius:13px;padding:17px 19px;margin-bottom:26px">
                    <p style="margin:0 0 7px;font-size:10px;font-weight:700;color:#9ca3af;letter-spacing:.05em;text-transform:uppercase">{System.Net.WebUtility.HtmlEncode(senderName)}</p>
                    <p style="margin:0;font-size:14px;color:#14213d;line-height:1.7;white-space:pre-wrap">{System.Net.WebUtility.HtmlEncode(preview)}</p>
                  </div>
                  <a href="{ticketUrl}" style="display:inline-block;background:#c91544;color:#ffffff;padding:13px 26px;border-radius:11px;text-decoration:none;font-weight:700;font-size:13px;letter-spacing:-.01em">View conversation →</a>
                  <p style="margin:24px 0 0;font-size:11px;color:#9ca3af;line-height:1.7">This is an automated notification from LifeLink Blood Emergency Pakistan.<br>Sign in to reply: <a href="{ticketUrl}" style="color:#c91544">{ticketUrl}</a></p>
                </div>
              </div>
            </body>
            </html>
            """;

        return await SendAsync(recipient, emailSubject, html, isHtml: true);
    }

    public async Task<bool> SendFamilyInviteEmailAsync(string recipient, string memberName, string senderName, string appUrl)
    {
        var subject = $"{senderName} added you to their LifeLink family circle";
        var html = $"""
            <!DOCTYPE html>
            <html>
            <head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
            <body style="margin:0;padding:24px;background:#f5f3ee;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif">
              <div style="max-width:520px;margin:0 auto;background:#ffffff;border-radius:18px;border:1px solid #e4dfd3;overflow:hidden">
                <div style="background:#14213d;padding:20px 28px;display:flex;align-items:center;gap:12px">
                  <div style="width:38px;height:38px;background:#c91544;border-radius:11px;display:inline-block;line-height:38px;text-align:center;font-weight:700;font-size:15px;color:#fff">LL</div>
                  &nbsp;<span style="color:#ffffff;font-weight:700;font-size:15px">LifeLink Blood Emergency</span>
                </div>
                <div style="padding:30px 28px">
                  <p style="margin:0 0 5px;font-size:10px;font-weight:700;color:#c91544;letter-spacing:.08em;text-transform:uppercase">Family Circle</p>
                  <h1 style="margin:0 0 10px;font-size:22px;font-weight:700;color:#14213d;line-height:1.25">You've been added, {System.Net.WebUtility.HtmlEncode(memberName)}.</h1>
                  <p style="margin:0 0 22px;font-size:14px;color:#778195;line-height:1.6">{System.Net.WebUtility.HtmlEncode(senderName)} has added you to their LifeLink family circle. If they ever trigger an emergency SOS, you'll receive an email notification immediately so you can respond and help.</p>
                  <a href="{appUrl}" style="display:inline-block;background:#c91544;color:#ffffff;padding:13px 26px;border-radius:11px;text-decoration:none;font-weight:700;font-size:13px;letter-spacing:-.01em">Open LifeLink →</a>
                  <p style="margin:24px 0 0;font-size:11px;color:#9ca3af;line-height:1.7">This notification was sent because {System.Net.WebUtility.HtmlEncode(senderName)} listed this email as a family contact.<br>If this was unexpected, you can safely ignore this email.</p>
                </div>
              </div>
            </body>
            </html>
            """;
        return await SendAsync(recipient, subject, html, isHtml: true);
    }

    public async Task<bool> SendSosEmailAsync(
        string recipient, string memberName, string senderName,
        bool locationShared, string appUrl,
        double? latitude = null, double? longitude = null)
    {
        var subject = $"🚨 EMERGENCY SOS from {senderName} — LifeLink";
        var hasCoords = latitude.HasValue && longitude.HasValue;
        var mapsUrl = hasCoords
            ? $"https://www.google.com/maps?q={latitude!.Value.ToString("F6", System.Globalization.CultureInfo.InvariantCulture)},{longitude!.Value.ToString("F6", System.Globalization.CultureInfo.InvariantCulture)}"
            : null;
        var locationNote = hasCoords
            ? $"Their location at the time of the SOS was shared with this alert ({latitude!.Value.ToString("F5", System.Globalization.CultureInfo.InvariantCulture)}, {longitude!.Value.ToString("F5", System.Globalization.CultureInfo.InvariantCulture)})."
            : locationShared
                ? "Their live location was shared with this alert."
                : "Location was not shared with this alert.";
        var mapsButton = mapsUrl is not null
            ? $"""<a href="{mapsUrl}" style="display:inline-block;background:#1a73e8;color:#ffffff;padding:13px 26px;border-radius:11px;text-decoration:none;font-weight:700;font-size:13px;letter-spacing:-.01em;margin-right:10px">📍 Open in Google Maps →</a>"""
            : "";
        var html = $"""
            <!DOCTYPE html>
            <html>
            <head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
            <body style="margin:0;padding:24px;background:#f5f3ee;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif">
              <div style="max-width:520px;margin:0 auto;background:#ffffff;border-radius:18px;border:1px solid #e4dfd3;overflow:hidden">
                <div style="background:#8f1e39;padding:20px 28px;display:flex;align-items:center;gap:12px">
                  <div style="width:38px;height:38px;background:#c91544;border-radius:11px;display:inline-block;line-height:38px;text-align:center;font-weight:700;font-size:15px;color:#fff">🚨</div>
                  &nbsp;<span style="color:#ffffff;font-weight:700;font-size:15px">LifeLink Emergency SOS</span>
                </div>
                <div style="padding:30px 28px">
                  <p style="margin:0 0 5px;font-size:10px;font-weight:700;color:#c91544;letter-spacing:.08em;text-transform:uppercase">Urgent Alert</p>
                  <h1 style="margin:0 0 10px;font-size:22px;font-weight:700;color:#14213d;line-height:1.25">{System.Net.WebUtility.HtmlEncode(senderName)} triggered an emergency SOS.</h1>
                  <div style="background:#fff5f0;border:1px solid #f3c0c0;border-radius:13px;padding:17px 19px;margin-bottom:22px">
                    <p style="margin:0 0 6px;font-size:13px;font-weight:700;color:#8f1e39">This person may need immediate help.</p>
                    <p style="margin:0;font-size:13px;color:#14213d;line-height:1.6">{System.Net.WebUtility.HtmlEncode(locationNote)}<br>Contact them immediately or call local emergency services (1122 / 115) if you cannot reach them.</p>
                  </div>
                  <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center">
                    {mapsButton}
                    <a href="{appUrl}" style="display:inline-block;background:#8f1e39;color:#ffffff;padding:13px 26px;border-radius:11px;text-decoration:none;font-weight:700;font-size:13px;letter-spacing:-.01em">Open LifeLink →</a>
                  </div>
                  <p style="margin:24px 0 0;font-size:11px;color:#9ca3af;line-height:1.7">You received this alert because you are listed in {System.Net.WebUtility.HtmlEncode(senderName)}'s LifeLink family circle.<br>Pakistan emergency services: Rescue 1122 · Edhi Foundation 115 · Aman 1021</p>
                </div>
              </div>
            </body>
            </html>
            """;
        return await SendAsync(recipient, subject, html, isHtml: true);
    }
}