namespace PersonalHub.Modules.Auth.Application.Contracts;

/// <summary>
/// Token pair handed back by sign-in, refresh and password reset. The shape is part of the HTTP contract, so the
/// endpoints serialize it as-is.
/// </summary>
public sealed record TokenResponse(
    string TokenType,
    string AccessToken,
    int ExpiresIn,
    string RefreshToken,
    DateTimeOffset RefreshTokenExpiresAt);
