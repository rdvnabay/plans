namespace PersonalHub.Modules.Auth.Application.Contracts;

/// <summary>Newly issued refresh token: the raw value is returned to the client once and only its hash is stored.</summary>
public sealed record IssuedRefreshToken(string Value, DateTimeOffset ExpiresAt);
