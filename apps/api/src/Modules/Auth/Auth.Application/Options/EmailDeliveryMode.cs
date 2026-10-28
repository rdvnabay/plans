namespace PersonalHub.Modules.Auth.Application.Options;

public enum EmailDeliveryMode
{
    /// <summary>Development default: messages are written as .eml files to <see cref="AccountEmailOptions.PickupDirectory"/>.</summary>
    Pickup,
    Smtp,
    /// <summary>No delivery configured: requests still succeed (no account oracle) but a warning is logged.</summary>
    Disabled,
}
