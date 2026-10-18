using System.Security.Cryptography;
using System.Threading.RateLimiting;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.RateLimiting;
using PersonalHub.Api.Identity.Auth.Email;
using PersonalHub.Infrastructure.Data;
using PersonalHub.Infrastructure.Data.Identity;

namespace PersonalHub.Api.Identity.Auth;

public static class AuthServiceCollectionExtensions
{
    public static IServiceCollection AddPersonalHubAuth(this IServiceCollection services, IConfiguration configuration, IHostEnvironment environment)
    {
        var options = configuration.GetSection(AuthOptions.SectionName).Get<AuthOptions>() ?? new AuthOptions();
        if (!JwtOptions.IsValidKey(options.Jwt.SigningKey))
        {
            if (!environment.IsDevelopment())
                throw new InvalidOperationException("Auth:Jwt:SigningKey must be at least 32 bytes outside Development (use an environment variable or secret store).");

            // Development convenience: a per-process random key. Access tokens die on restart; clients refresh.
            options.Jwt.SigningKey = Convert.ToBase64String(RandomNumberGenerator.GetBytes(64));
        }
        if (options.Jwt.AccessTokenMinutes is < 1 or > 60)
            throw new InvalidOperationException("Auth:Jwt:AccessTokenMinutes must be between 1 and 60.");
        if (options.RefreshTokens.SlidingDays < 1 || options.RefreshTokens.AbsoluteDays < options.RefreshTokens.SlidingDays)
            throw new InvalidOperationException("Auth:RefreshTokens lifetimes are invalid.");

        services.AddSingleton(options);
        services.AddSingleton(options.Jwt);
        services.AddSingleton(options.RefreshTokens);
        services.AddSingleton(options.Google);
        services.AddSingleton<AccessTokenIssuer>();
        services.AddSingleton<IGoogleIdTokenValidator, GoogleIdTokenValidator>();
        services.AddScoped<RefreshTokenService>();
        services.AddScoped<TokenFactory>();

        services
            .AddIdentityCore<PersonalHubUser>(identity =>
            {
                identity.User.RequireUniqueEmail = true;
                identity.Password.RequiredLength = 12;
                identity.Password.RequireDigit = true;
                identity.Password.RequireLowercase = true;
                identity.Password.RequireUppercase = true;
                identity.Password.RequireNonAlphanumeric = true;
                identity.Lockout.AllowedForNewUsers = true;
                identity.Lockout.MaxFailedAccessAttempts = 5;
                identity.Lockout.DefaultLockoutTimeSpan = TimeSpan.FromMinutes(15);
                // Short numeric codes (TOTP bound to the security stamp, valid a few minutes) instead of long
                // link tokens: easy to type on a phone, and invalidated as soon as the password changes.
                identity.Tokens.PasswordResetTokenProvider = TokenOptions.DefaultEmailProvider;
                identity.Tokens.EmailConfirmationTokenProvider = TokenOptions.DefaultEmailProvider;
            })
            .AddRoles<IdentityRole<Guid>>()
            .AddEntityFrameworkStores<PersonalHubDbContext>()
            .AddSignInManager()
            .AddDefaultTokenProviders()
            .AddErrorDescriber<TurkishIdentityErrorDescriber>();

        if (!AccountEmailOptions.IsValidFromAddress(options.Email.FromAddress))
            throw new InvalidOperationException("Auth:Email:FromAddress must be a valid e-mail address.");
        services.AddSingleton(options.Email);
        services.AddSingleton<AccountEmailQueue>();
        services.AddHostedService<AccountEmailDispatcher>();
        var mode = options.Email.Mode
            ?? (environment.IsDevelopment() ? EmailDeliveryMode.Pickup
                : string.IsNullOrWhiteSpace(options.Email.Smtp.Host) ? EmailDeliveryMode.Disabled : EmailDeliveryMode.Smtp);
        switch (mode)
        {
            case EmailDeliveryMode.Smtp:
                if (string.IsNullOrWhiteSpace(options.Email.Smtp.Host))
                    throw new InvalidOperationException("Auth:Email:Smtp:Host is required when Auth:Email:Mode is Smtp.");
                if (!options.Email.Smtp.IsValidPort)
                    throw new InvalidOperationException("Auth:Email:Smtp:Port must be between 1 and 65535.");
                services.AddSingleton<IEmailTransport>(new SmtpEmailTransport(options.Email.Smtp));
                break;
            case EmailDeliveryMode.Pickup:
                var directory = options.Email.PickupDirectory ?? Path.Combine(Path.GetTempPath(), "personalhub-mail");
                services.AddSingleton<IEmailTransport>(new PickupDirectoryEmailTransport(directory));
                break;
            default:
                services.AddSingleton<IEmailTransport, DisabledEmailTransport>();
                break;
        }

        var authentication = services
            .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
            .AddJwtBearer(jwt =>
            {
                jwt.MapInboundClaims = false;
                jwt.TokenValidationParameters = AccessTokenIssuer.CreateValidationParameters(options.Jwt);
            });
        if (environment.IsDevelopment())
        {
            authentication.AddScheme<Microsoft.AspNetCore.Authentication.AuthenticationSchemeOptions, DevelopmentGuestAuthenticationHandler>(
                DevelopmentGuestAuthenticationHandler.SchemeName,
                _ => { });
        }

        services.AddAuthorization(authorization =>
        {
            var fallback = new AuthorizationPolicyBuilder(JwtBearerDefaults.AuthenticationScheme);
            if (environment.IsDevelopment())
                fallback.AddAuthenticationSchemes(DevelopmentGuestAuthenticationHandler.SchemeName);
            authorization.FallbackPolicy = fallback.RequireAuthenticatedUser().Build();
        });

        services.AddRateLimiter(limiter =>
        {
            limiter.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
            // Password guessing / account creation / Google exchange: tight per-IP budget (lockout covers per-account).
            limiter.AddPolicy(AuthEndpoints.CredentialsRateLimit, context => PerIp(context, permits: options.CredentialsPermitLimit, window: TimeSpan.FromMinutes(10)));
            // Refresh/logout are cheap and frequent (every 15 minutes per device) but still bounded.
            limiter.AddPolicy(AuthEndpoints.TokenRateLimit, context => PerIp(context, permits: options.TokenPermitLimit, window: TimeSpan.FromMinutes(10)));
        });

        return services;
    }

    private static RateLimitPartition<string> PerIp(HttpContext context, int permits, TimeSpan window) =>
        RateLimitPartition.GetSlidingWindowLimiter(
            context.Connection.RemoteIpAddress?.ToString() ?? "unknown",
            _ => new SlidingWindowRateLimiterOptions
            {
                PermitLimit = permits,
                Window = window,
                SegmentsPerWindow = 5,
                QueueLimit = 0,
                AutoReplenishment = true,
            });
}
