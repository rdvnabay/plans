namespace PersonalHub.Modules.Auth.Infrastructure;

public interface IGoogleIdTokenValidator
{
    /// <summary>Returns the verified identity, or null when the token is invalid, expired or for another app.</summary>
    Task<GoogleIdentity?> ValidateAsync(string? idToken, CancellationToken cancellationToken);
}
