using PersonalHub.Modules.Auth.Application.Contracts;

namespace PersonalHub.Modules.Auth.Application.Abstractions;

/// <summary>
/// Rotating refresh tokens with reuse detection (OAuth 2.0 Security BCP). Raw tokens are returned to the
/// client once; only their hash is persisted.
/// </summary>
public interface IRefreshTokenStore
{
    Task<IssuedRefreshToken> IssueAsync(Guid userId, CancellationToken cancellationToken);

    Task<RefreshRotationResult> RotateAsync(string? rawToken, CancellationToken cancellationToken);

    /// <summary>Signs out the session the token belongs to. Unknown tokens are ignored (no oracle).</summary>
    Task RevokeAsync(string? rawToken, CancellationToken cancellationToken);

    Task RevokeAllAsync(Guid userId, string reason, CancellationToken cancellationToken);
}
