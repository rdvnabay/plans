using PersonalHub.Modules.Auth.Application.Contracts;

namespace PersonalHub.Modules.Auth.Application.Abstractions;

/// <summary>Builds the token pair returned by sign-in use cases and applies configured role grants.</summary>
/// <remarks><c>UserManager</c> and <c>RoleManager</c> accept no cancellation token, so implementations cannot forward it.</remarks>
public interface IAuthTokens
{
    /// <summary>Issues a fresh refresh token plus its access token; null when the account no longer exists.</summary>
    Task<TokenResponse?> IssueAsync(Guid userId, CancellationToken cancellationToken);

    /// <summary>Issues only a new access token for an already rotated refresh token; null when the account is gone.</summary>
    Task<TokenResponse?> IssueAccessAsync(Guid userId, IssuedRefreshToken refresh, CancellationToken cancellationToken);
}
