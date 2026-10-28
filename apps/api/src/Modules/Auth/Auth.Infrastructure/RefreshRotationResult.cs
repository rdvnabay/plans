namespace PersonalHub.Modules.Auth.Infrastructure;

public sealed record RefreshRotationResult(RefreshRotationStatus Status, Guid UserId = default, IssuedRefreshToken? Token = null);
