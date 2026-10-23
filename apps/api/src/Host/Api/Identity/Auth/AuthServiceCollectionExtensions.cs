using System.Security.Cryptography;
using System.Threading.RateLimiting;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.Extensions.Options;
using PersonalHub.Api.Identity.Auth.Email;
using PersonalHub.Infrastructure.Data;
using PersonalHub.Infrastructure.Data.Identity;

namespace PersonalHub.Api.Identity.Auth;

public static class AuthServiceCollectionExtensions
{
    public static IServiceCollection AddPersonalHubAuth(this IServiceCollection services, IConfiguration configuration, IHostEnvironment environment)
    {
        // Root-level data annotations are validated here; the nested Jwt/RefreshTokens/Email rules live in
        // AuthOptionsValidator because annotations do not reach nested options. ValidateOnStart runs both
        // before the host serves a request (CFG-01).
        services.AddOptions<AuthOptions>()
            .Bind(configuration.GetSection(AuthOptions.SectionName))
            .Configure<IHostEnvironment>((options, hostEnvironment) =>
            {
                // Development convenience: a per-process random key. Access tokens die on restart; clients refresh.
                if (hostEnvironment.IsDevelopment() && !JwtOptions.IsValidKey(options.Jwt.SigningKey))
                    options.Jwt.SigningKey = Convert.ToBase64String(RandomNumberGenerator.GetBytes(64));
            })
            .ValidateDataAnnotations()
            .ValidateOnStart();
        services.AddSingleton<IValidateOptions<AuthOptions>, AuthOptionsValidator>();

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

        // The transport is chosen from the validated options, so a misconfigured SMTP relay is rejected at
        // startup by AuthOptionsValidator instead of failing on the first e-mail.
        services.AddSingleton<IEmailTransport>(provider =>
        {
            var email = provider.GetRequiredService<IOptions<AuthOptions>>().Value.Email;
            return email.ResolveMode(environment.IsDevelopment()) switch
            {
                EmailDeliveryMode.Smtp => new SmtpEmailTransport(email.Smtp),
                EmailDeliveryMode.Pickup => new PickupDirectoryEmailTransport(email.PickupDirectory ?? Path.Combine(Path.GetTempPath(), "personalhub-mail")),
                _ => (IEmailTransport)new DisabledEmailTransport(provider.GetRequiredService<ILogger<DisabledEmailTransport>>()),
            };
        });
        services.AddSingleton<AccountEmailQueue>();
        services.AddHostedService<AccountEmailDispatcher>();

        var authentication = services
            .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
            .AddJwtBearer();
        services.AddOptions<JwtBearerOptions>(JwtBearerDefaults.AuthenticationScheme)
            .Configure<IOptions<AuthOptions>>((jwt, auth) =>
            {
                jwt.MapInboundClaims = false;
                jwt.TokenValidationParameters = AccessTokenIssuer.CreateValidationParameters(auth.Value.Jwt);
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
        });
        services.AddOptions<RateLimiterOptions>()
            .Configure<IOptions<AuthOptions>>((limiter, auth) =>
            {
                // Password guessing / account creation / Google exchange: tight per-IP budget (lockout covers per-account).
                limiter.AddPolicy(AuthEndpoints.CredentialsRateLimit, context => PerIp(context, permits: auth.Value.CredentialsPermitLimit, window: TimeSpan.FromMinutes(10)));
                // Refresh/logout are cheap and frequent (every 15 minutes per device) but still bounded.
                limiter.AddPolicy(AuthEndpoints.TokenRateLimit, context => PerIp(context, permits: auth.Value.TokenPermitLimit, window: TimeSpan.FromMinutes(10)));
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
