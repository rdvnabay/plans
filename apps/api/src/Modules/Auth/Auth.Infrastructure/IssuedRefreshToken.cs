namespace PersonalHub.Modules.Auth.Infrastructure;

public sealed record IssuedRefreshToken(string Value, DateTimeOffset ExpiresAt);
