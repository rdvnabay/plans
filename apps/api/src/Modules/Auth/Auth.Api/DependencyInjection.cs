using System.Threading.RateLimiting;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.AspNetCore.Routing;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Options;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Auth.Api.Endpoints;
using PersonalHub.Modules.Auth.Application;
using PersonalHub.Modules.Auth.Application.Options;

namespace PersonalHub.Modules.Auth.Api;

public static class DependencyInjection
{
    /// <summary>Registers the auth use cases and their rate limiting policies.</summary>
    public static IServiceCollection AddAuthModule(this IServiceCollection services)
    {
        services.AddAuthModuleApplication();
        services.AddEndpoints(typeof(DependencyInjection).Assembly);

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

    /// <summary>Maps the Auth module's HTTP endpoints.</summary>
    public static IEndpointRouteBuilder MapAuthEndpoints(this IEndpointRouteBuilder endpoints)
    {
        endpoints.MapGroup("/api/v1/auth").WithTags("Auth").MapEndpoints(typeof(DependencyInjection).Assembly);
        return endpoints;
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
