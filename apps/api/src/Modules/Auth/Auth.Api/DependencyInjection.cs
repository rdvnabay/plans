using System.Threading.RateLimiting;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Options;
using PersonalHub.Modules.Auth.Application;
using PersonalHub.Modules.Auth.Application.Options;

namespace PersonalHub.Modules.Auth.Api;

public static class DependencyInjection
{
    /// <summary>Registers the auth use cases and their rate limiting policies.</summary>
    public static IServiceCollection AddAuthModule(this IServiceCollection services)
    {
        services.AddAuthModuleApplication();

        services.AddRateLimiter(limiter =>
        {
            limiter.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
        });
        services.AddOptions<RateLimiterOptions>()
            .Configure<IOptions<AuthOptions>>((limiter, auth) =>
            {
                // Password guessing / account creation / Google exchange: tight per-IP budget (lockout covers per-account).
                limiter.AddPolicy(AuthController.CredentialsRateLimit, context => PerIp(context, permits: auth.Value.CredentialsPermitLimit, window: TimeSpan.FromMinutes(10)));
                // Refresh/logout are cheap and frequent (every 15 minutes per device) but still bounded.
                limiter.AddPolicy(AuthController.TokenRateLimit, context => PerIp(context, permits: auth.Value.TokenPermitLimit, window: TimeSpan.FromMinutes(10)));
            });

        return services;
    }

    /// <summary>
    /// Adds <see cref="AuthController"/> to MVC. The use cases and rate limiting policies are registered by
    /// <see cref="AddAuthModule"/>; this entry point only owns the module's HTTP surface.
    /// </summary>
    public static IMvcBuilder AddAuthModuleApi(this IMvcBuilder mvcBuilder)
    {
        mvcBuilder.AddApplicationPart(typeof(AuthController).Assembly);
        return mvcBuilder;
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
