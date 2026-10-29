namespace PersonalHub.Modules.Auth.Application.Commands.RefreshSession;

/// <summary>Exchanges a refresh token for a new token pair.</summary>
public sealed record RefreshSessionCommand(string? RefreshToken);
