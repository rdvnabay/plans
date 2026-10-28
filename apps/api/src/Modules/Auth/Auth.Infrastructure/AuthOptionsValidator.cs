using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Options;
using PersonalHub.Modules.Auth.Application.Options;

namespace PersonalHub.Modules.Auth.Infrastructure;

/// <summary>
/// Rules data annotations cannot express: signing key strength, cross-field refresh lifetimes, the rate-limit
/// budgets the limiter needs and the e-mail transport the resolved mode requires. Runs at startup
/// (<c>ValidateOnStart</c>), so a bad configuration still stops the application before it serves a request.
/// </summary>
public sealed class AuthOptionsValidator(IHostEnvironment environment) : IValidateOptions<AuthOptions>
{
    public ValidateOptionsResult Validate(string? name, AuthOptions options)
    {
        var failures = new List<string>();

        ValidateTokenSettings(options, failures);
        ValidateRateLimits(options, failures);
        ValidateEmail(options, failures);

        return failures.Count == 0 ? ValidateOptionsResult.Success : ValidateOptionsResult.Fail(failures);
    }

    private static void ValidateTokenSettings(AuthOptions options, List<string> failures)
    {
        if (!JwtOptions.IsValidKey(options.Jwt.SigningKey))
            failures.Add("Auth:Jwt:SigningKey must be at least 32 bytes outside Development (use an environment variable or secret store).");

        if (options.Jwt.AccessTokenMinutes is < 1 or > 60)
            failures.Add("Auth:Jwt:AccessTokenMinutes must be between 1 and 60.");

        if (options.RefreshTokens.SlidingDays < 1 || options.RefreshTokens.AbsoluteDays < options.RefreshTokens.SlidingDays)
            failures.Add("Auth:RefreshTokens lifetimes are invalid.");
    }

    private static void ValidateRateLimits(AuthOptions options, List<string> failures)
    {
        // A zero budget does not mean "unlimited": the sliding window limiter rejects it on the first auth
        // request, so the failure would surface as a 500 instead of a startup error.
        if (options.CredentialsPermitLimit < 1)
            failures.Add("Auth:CredentialsPermitLimit must be at least 1.");
        if (options.TokenPermitLimit < 1)
            failures.Add("Auth:TokenPermitLimit must be at least 1.");
    }

    private void ValidateEmail(AuthOptions options, List<string> failures)
    {
        if (!AccountEmailOptions.IsValidFromAddress(options.Email.FromAddress))
            failures.Add("Auth:Email:FromAddress must be a valid e-mail address.");

        // Pickup writes verification and password-reset codes as plain .eml files on the server, so it is a
        // development convenience only.
        if (options.Email.Mode == EmailDeliveryMode.Pickup && !environment.IsDevelopment())
            failures.Add("Auth:Email:Mode=Pickup is only allowed in Development; otherwise codes are written to disk as files.");

        if (options.Email.ResolveMode(environment.IsDevelopment()) == EmailDeliveryMode.Smtp)
        {
            if (string.IsNullOrWhiteSpace(options.Email.Smtp.Host))
                failures.Add("Auth:Email:Smtp:Host is required when Auth:Email:Mode is Smtp.");
            if (!options.Email.Smtp.IsValidPort)
                failures.Add("Auth:Email:Smtp:Port must be between 1 and 65535.");
        }
    }
}
