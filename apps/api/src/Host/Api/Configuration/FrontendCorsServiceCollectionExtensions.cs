using Microsoft.AspNetCore.Cors.Infrastructure;
using Microsoft.Extensions.Options;
using Microsoft.Net.Http.Headers;
using PersonalHub.Api.Observability;
using PersonalHub.Modules.Auth.Infrastructure;

namespace PersonalHub.Api.Configuration;

public static class FrontendCorsServiceCollectionExtensions
{
    public const string PolicyName = "Frontend";

    /// <summary>Builds the CORS policy from the validated options, so the origins that pass validation are the ones used.</summary>
    public static IServiceCollection AddFrontendCors(this IServiceCollection services, IConfiguration configuration)
    {
        services.AddOptions<FrontendCorsOptions>()
            .Bind(configuration.GetSection(FrontendCorsOptions.SectionName))
            .Validate(FrontendCorsOptions.AreOriginsValid, "Cors:AllowedOrigins must contain only absolute HTTP or HTTPS origins.")
            .ValidateOnStart();

        services.AddCors();
        services.AddOptions<CorsOptions>()
            .Configure<IOptions<FrontendCorsOptions>>((cors, frontend) => cors.AddPolicy(PolicyName, policy =>
            {
                if (frontend.Value.AllowedOrigins.Length == 0)
                    return;

                policy.WithOrigins(frontend.Value.AllowedOrigins)
                      .WithMethods(HttpMethods.Get, HttpMethods.Post, HttpMethods.Put, HttpMethods.Patch, HttpMethods.Delete, HttpMethods.Options)
                      .WithHeaders(HeaderNames.ContentType, HeaderNames.Authorization, DevelopmentGuestAuthenticationHandler.HeaderName)
                      .WithExposedHeaders(RequestTraceId.HeaderName);
            }));

        return services;
    }
}
