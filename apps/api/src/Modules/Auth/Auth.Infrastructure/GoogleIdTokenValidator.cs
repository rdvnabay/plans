using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.JsonWebTokens;
using Microsoft.IdentityModel.Protocols;
using Microsoft.IdentityModel.Protocols.OpenIdConnect;
using Microsoft.IdentityModel.Tokens;
using PersonalHub.Modules.Auth.Application.Options;

namespace PersonalHub.Modules.Auth.Infrastructure;

public sealed record GoogleIdentity(string Subject, string Email, bool EmailVerified);

public interface IGoogleIdTokenValidator
{
    /// <summary>Returns the verified identity, or null when the token is invalid, expired or for another app.</summary>
    Task<GoogleIdentity?> ValidateAsync(string? idToken, CancellationToken cancellationToken);
}

/// <summary>
/// Verifies Google ID tokens locally against Google's published signing keys (JWKS, cached and refreshed by
/// the configuration manager): signature, issuer, audience (our client IDs) and lifetime.
/// No call to Google per sign-in and no client secret on the server.
/// </summary>
public sealed class GoogleIdTokenValidator(IOptions<AuthOptions> options, ILogger<GoogleIdTokenValidator> logger) : IGoogleIdTokenValidator
{
    private const string MetadataAddress = "https://accounts.google.com/.well-known/openid-configuration";
    private static readonly string[] Issuers = ["https://accounts.google.com", "accounts.google.com"];

    private readonly GoogleAuthOptions _google = options.Value.Google;

    private readonly ConfigurationManager<OpenIdConnectConfiguration> configuration = new(
        MetadataAddress,
        new OpenIdConnectConfigurationRetriever(),
        new HttpDocumentRetriever { RequireHttps = true });
    private readonly JsonWebTokenHandler handler = new();

    public async Task<GoogleIdentity?> ValidateAsync(string? idToken, CancellationToken cancellationToken)
    {
        if (!_google.Enabled || string.IsNullOrWhiteSpace(idToken) || idToken.Length > 4096) return null;

        var result = await ValidateOnceAsync(idToken, cancellationToken);
        if (result.Exception is SecurityTokenSignatureKeyNotFoundException)
        {
            // Google rotated its keys: refresh the cached JWKS once and retry.
            configuration.RequestRefresh();
            result = await ValidateOnceAsync(idToken, cancellationToken);
        }
        if (!result.IsValid)
        {
            logger.LogInformation("Google ID token rejected: {Reason}", result.Exception?.GetType().Name);
            return null;
        }

        var claims = result.Claims;
        var subject = claims.TryGetValue(JwtRegisteredClaimNames.Sub, out var sub) ? sub as string : null;
        var email = claims.TryGetValue(JwtRegisteredClaimNames.Email, out var mail) ? mail as string : null;
        var verified = claims.TryGetValue(JwtRegisteredClaimNames.EmailVerified, out var flag) && flag is true or "true";
        return string.IsNullOrWhiteSpace(subject) || string.IsNullOrWhiteSpace(email)
            ? null
            : new GoogleIdentity(subject, email, verified);
    }

    private async Task<TokenValidationResult> ValidateOnceAsync(string idToken, CancellationToken cancellationToken)
    {
        var metadata = await configuration.GetConfigurationAsync(cancellationToken);
        return await handler.ValidateTokenAsync(idToken, new TokenValidationParameters
        {
            ValidIssuers = Issuers,
            ValidAudiences = _google.ClientIds.Where(id => !string.IsNullOrWhiteSpace(id)),
            IssuerSigningKeys = metadata.SigningKeys,
            ValidAlgorithms = [SecurityAlgorithms.RsaSha256],
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            RequireExpirationTime = true,
            RequireSignedTokens = true,
            ClockSkew = TimeSpan.FromMinutes(1),
        });
    }
}
