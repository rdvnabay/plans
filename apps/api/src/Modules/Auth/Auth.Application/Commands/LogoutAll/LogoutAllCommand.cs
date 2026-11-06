using PersonalHub.BuildingBlocks.Application;

namespace PersonalHub.Modules.Auth.Application.Commands.LogoutAll;

/// <summary>
/// Ends every session of the signed-in account and rotates the security stamp, so outstanding access tokens
/// stop being accepted as well.
/// </summary>
public sealed record LogoutAllCommand(Guid UserId) : ICommand;
