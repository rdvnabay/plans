using PersonalHub.Modules.Auth.Application.Contracts;

namespace PersonalHub.Modules.Auth.Application.Abstractions;

/// <summary>Verifies Google ID tokens against Google's published signing keys.</summary>
public interface IGoogleIdTokenValidator
{
    /// <summary>Returns the verified identity, or null when the token is invalid, expired or for another app.</summary>
    Task<GoogleIdentity?> ValidateAsync(string? idToken, CancellationToken cancellationToken);
}
