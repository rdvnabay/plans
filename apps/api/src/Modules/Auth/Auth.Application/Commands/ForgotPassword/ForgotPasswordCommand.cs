using PersonalHub.BuildingBlocks.Application;

namespace PersonalHub.Modules.Auth.Application.Commands.ForgotPassword;

/// <summary>
/// Sends a reset code when the address has an unlocked account. The result never says whether it does:
/// the endpoint answers 204 either way and the message is queued in the background.
/// </summary>
public sealed record ForgotPasswordCommand(string? Email) : ICommand;
