using System.Net.Mail;

namespace PersonalHub.Modules.Auth.Application.Options;

public sealed class AccountEmailOptions
{
    public EmailDeliveryMode? Mode { get; set; }
    public string? PickupDirectory { get; set; }
    public string FromAddress { get; set; } = "no-reply@personalhub.local";
    public string FromName { get; set; } = "İvme";
    public SmtpOptions Smtp { get; set; } = new();

    public static bool IsValidFromAddress(string? address) =>
        !string.IsNullOrWhiteSpace(address) && MailAddress.TryCreate(address, out _);

    /// <summary>Configured mode, or the environment default: pickup in Development, SMTP when a host exists, otherwise disabled.</summary>
    public EmailDeliveryMode ResolveMode(bool isDevelopment) =>
        Mode ?? (isDevelopment ? EmailDeliveryMode.Pickup
            : string.IsNullOrWhiteSpace(Smtp.Host) ? EmailDeliveryMode.Disabled : EmailDeliveryMode.Smtp);
}
