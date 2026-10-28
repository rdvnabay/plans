namespace PersonalHub.Modules.Auth.Application.Options;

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
