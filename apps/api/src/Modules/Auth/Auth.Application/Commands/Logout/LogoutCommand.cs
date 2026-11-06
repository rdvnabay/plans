using PersonalHub.BuildingBlocks.Application;

namespace PersonalHub.Modules.Auth.Application.Commands.Logout;

/// <summary>Ends the session the refresh token belongs to. Unknown tokens are accepted silently (no oracle).</summary>
public sealed record LogoutCommand(string? RefreshToken) : ICommand;
