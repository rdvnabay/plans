using MimeKit;

namespace PersonalHub.Api.Identity.Auth.Email;

public enum EmailDeliveryMode
{
    /// <summary>Development default: messages are written as .eml files to <see cref="AccountEmailOptions.PickupDirectory"/>.</summary>
    Pickup,
    Smtp,
    /// <summary>No delivery configured: requests still succeed (no account oracle) but a warning is logged.</summary>
    Disabled,
}

public sealed class AccountEmailOptions
{
    public EmailDeliveryMode? Mode { get; set; }
    public string? PickupDirectory { get; set; }
    public string FromAddress { get; set; } = "no-reply@personalhub.local";
    public string FromName { get; set; } = "İvme";
    public SmtpOptions Smtp { get; set; } = new();

    public static bool IsValidFromAddress(string? address) =>
        !string.IsNullOrWhiteSpace(address) && MailboxAddress.TryParse(address, out var mailbox) && mailbox.Address.Contains('@', StringComparison.Ordinal);

    /// <summary>Configured mode, or the environment default: pickup in Development, SMTP when a host exists, otherwise disabled.</summary>
    public EmailDeliveryMode ResolveMode(bool isDevelopment) =>
        Mode ?? (isDevelopment ? EmailDeliveryMode.Pickup
            : string.IsNullOrWhiteSpace(Smtp.Host) ? EmailDeliveryMode.Disabled : EmailDeliveryMode.Smtp);
}

/// <summary>
/// Any SMTP relay works (e.g. Gmail with an app password, Brevo free tier). Port 465 uses implicit TLS,
/// anything else STARTTLS; plain-text SMTP is never used. Password via secrets only.
/// </summary>
public sealed class SmtpOptions
{
    public string? Host { get; set; }
    public int Port { get; set; } = 587;
    public string? UserName { get; set; }
    public string? Password { get; set; }

    public bool IsValidPort => Port is >= 1 and <= 65535;
}
