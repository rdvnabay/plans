using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Auth.Application.Contracts;

namespace PersonalHub.Modules.Auth.Application.Commands.ResetPassword;

/// <summary>Sets a new password with a code mailed to the address, then signs the account in.</summary>
public sealed record ResetPasswordCommand(string? Email, string? Code, string? NewPassword) : ICommand<TokenResponse>;
