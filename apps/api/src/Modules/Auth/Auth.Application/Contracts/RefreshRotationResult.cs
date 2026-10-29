namespace PersonalHub.Modules.Auth.Application.Contracts;

/// <summary>Result of presenting a refresh token: the successor token when rotated, or why it was rejected.</summary>
public sealed record RefreshRotationResult(RefreshRotationStatus Status, Guid UserId = default, IssuedRefreshToken? Token = null);
