using System.Threading.RateLimiting;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.AspNetCore.Routing;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Options;
using PersonalHub.Modules.Auth.Application.Options;
using PersonalHub.Modules.Auth.Infrastructure;

namespace PersonalHub.Modules.Auth.Api;

public static class DependencyInjection
{
    /// <summary>Registers the auth module infrastructure, endpoints and their rate limits.</summary>
    public static IServiceCollection AddAuthModule(this IServiceCollection services, IConfiguration configuration, IHostEnvironment environment)
    {
        services.AddAuthModuleInfrastructure(configuration, environment);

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

    /// <summary>Maps <c>/api/v1/auth</c>: e-mail/password, Google, refresh, password reset and e-mail confirmation.</summary>
    public static IEndpointRouteBuilder MapAuthEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/v1/auth").WithTags("Auth");
        AuthEndpoints.Map(group);
        AccountRecoveryEndpoints.Map(group);
        return app;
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
