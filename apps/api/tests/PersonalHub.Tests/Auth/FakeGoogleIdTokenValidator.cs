using PersonalHub.Modules.Auth.Application.Abstractions;
using PersonalHub.Modules.Auth.Application.Contracts;

namespace PersonalHub.Tests.Auth;

/// <summary>Accepts tokens of the form "google|subject|email|verified" so tests control the identity.</summary>
public sealed class FakeGoogleIdTokenValidator : IGoogleIdTokenValidator
{
    public Task<GoogleIdentity?> ValidateAsync(string? idToken, CancellationToken cancellationToken)
    {
        var parts = idToken?.Split('|');
        return Task.FromResult(parts is ["google", var subject, var email, var verified]
            ? new GoogleIdentity(subject, email, verified == "true")
            : null);
    }
}
