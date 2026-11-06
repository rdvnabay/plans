using System.Security.Cryptography;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using PersonalHub.Infrastructure.Data.Interceptors;
using PersonalHub.Modules.Auth.Application.Abstractions;
using PersonalHub.Modules.Auth.Application.Options;
using PersonalHub.Modules.Auth.Infrastructure.Persistence;

namespace PersonalHub.Modules.Auth.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddAuthModuleInfrastructure(this IServiceCollection services, IConfiguration configuration, IHostEnvironment environment)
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
        services.AddSingleton<IAccountEmails, AccountEmails>();
        services.AddScoped<IAccountStore, IdentityAccountStore>();
        services.AddScoped<IAccountSignIn, IdentityAccountSignIn>();
        services.AddScoped<IAccountSecurity, IdentityAccountSecurity>();
        services.AddScoped<IAccountCodes, IdentityAccountCodes>();
        services.AddScoped<IRefreshTokenStore, RefreshTokenService>();
        services.AddScoped<IAuthTokens, TokenFactory>();

        var connectionString = configuration.GetConnectionString("DefaultConnection")
            ?? throw new InvalidOperationException("Connection string 'DefaultConnection' is not configured.");
        services.AddDbContext<AuthDbContext>(options => options
            .UseSqlServer(
                connectionString,
                sql => sql.MigrationsHistoryTable("__EFMigrationsHistory", "auth"))
            .AddInterceptors(new UniqueConstraintViolationInterceptor()));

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
            .AddEntityFrameworkStores<AuthDbContext>()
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
            authentication.AddScheme<AuthenticationSchemeOptions, DevelopmentGuestAuthenticationHandler>(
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

        return services;
    }

    public static async Task MigrateAuthDatabaseAsync(this IServiceProvider services)
    {
        using var scope = services.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<AuthDbContext>();
        await context.Database.MigrateAsync();
    }
}
