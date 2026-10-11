using System.Security.Claims;
using System.Text.Encodings.Web;
using Microsoft.AspNetCore.Authentication;
using Microsoft.Extensions.Options;

namespace PersonalHub.Api.Identity;

public sealed class DevelopmentGuestAuthenticationHandler(
    IOptionsMonitor<AuthenticationSchemeOptions> options,
    ILoggerFactory logger,
    UrlEncoder encoder,
    IHostEnvironment environment)
    : AuthenticationHandler<AuthenticationSchemeOptions>(options, logger, encoder)
{
    public const string SchemeName = "PersonalHub.DevelopmentGuest";
    public const string HeaderName = "X-PersonalHub-Guest";

    protected override Task<AuthenticateResult> HandleAuthenticateAsync()
    {
        if ((!environment.IsDevelopment() && !environment.IsEnvironment("Testing")) ||
            !Request.Headers.TryGetValue(HeaderName, out var requested) ||
            !string.Equals(requested, "true", StringComparison.OrdinalIgnoreCase))
        {
            return Task.FromResult(AuthenticateResult.NoResult());
        }

        var claims = new[]
        {
            new Claim(ClaimTypes.NameIdentifier, "demo_user"),
            new Claim("sub", "demo_user"),
            new Claim(ClaimTypes.Name, "Misafir")
        };
        var identity = new ClaimsIdentity(claims, SchemeName);
        var principal = new ClaimsPrincipal(identity);
        var ticket = new AuthenticationTicket(principal, SchemeName);

        return Task.FromResult(AuthenticateResult.Success(ticket));
    }
}
