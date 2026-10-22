using Microsoft.Extensions.Options;
using PersonalHub.Api.Identity.Auth.Email;

namespace PersonalHub.Api.Identity.Auth;

/// <summary>
/// Rules data annotations cannot express: signing key strength, cross-field refresh lifetimes and the e-mail
/// transport the resolved mode requires. Runs at startup (<c>ValidateOnStart</c>), so a bad configuration still
/// stops the application before it serves a request.
/// </summary>
public sealed class AuthOptionsValidator(IHostEnvironment environment) : IValidateOptions<AuthOptions>
{
    public ValidateOptionsResult Validate(string? name, AuthOptions options)
    {
        var failures = new List<string>();

        if (!JwtOptions.IsValidKey(options.Jwt.SigningKey))
            failures.Add("Auth:Jwt:SigningKey must be at least 32 bytes outside Development (use an environment variable or secret store).");

        if (options.Jwt.AccessTokenMinutes is < 1 or > 60)
            failures.Add("Auth:Jwt:AccessTokenMinutes must be between 1 and 60.");

        if (options.RefreshTokens.SlidingDays < 1 || options.RefreshTokens.AbsoluteDays < options.RefreshTokens.SlidingDays)
            failures.Add("Auth:RefreshTokens lifetimes are invalid.");

        if (!AccountEmailOptions.IsValidFromAddress(options.Email.FromAddress))
            failures.Add("Auth:Email:FromAddress must be a valid e-mail address.");

        if (options.Email.ResolveMode(environment.IsDevelopment()) == EmailDeliveryMode.Smtp)
        {
            if (string.IsNullOrWhiteSpace(options.Email.Smtp.Host))
                failures.Add("Auth:Email:Smtp:Host is required when Auth:Email:Mode is Smtp.");
            if (!options.Email.Smtp.IsValidPort)
                failures.Add("Auth:Email:Smtp:Port must be between 1 and 65535.");
        }

        return failures.Count == 0 ? ValidateOptionsResult.Success : ValidateOptionsResult.Fail(failures);
    }
}
