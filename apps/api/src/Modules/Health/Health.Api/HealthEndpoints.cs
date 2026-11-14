using PersonalHub.BuildingBlocks.Validation;

namespace PersonalHub.Modules.Health.Api;

public static class HealthEndpoints
{
    private const string BaseRoute = "/api/v1/health";

    public static IEndpointRouteBuilder MapHealthEndpoints(this IEndpointRouteBuilder endpoints)
    {
        var health = endpoints.MapGroup(BaseRoute)
            .WithTags("Health");
        health.AddEndpointFilter<RequestValidationEndpointFilter>();
        health.MapEndpoints(typeof(HealthEndpoints).Assembly);

        return endpoints;
    }
}
