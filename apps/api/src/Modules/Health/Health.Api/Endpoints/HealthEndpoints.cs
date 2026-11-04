using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Routing;
using PersonalHub.BuildingBlocks.Validation;
using PersonalHub.Modules.Health.Api.Endpoints.DeleteDailySteps;
using PersonalHub.Modules.Health.Api.Endpoints.DeleteWeight;
using PersonalHub.Modules.Health.Api.Endpoints.GetHealthSummary;
using PersonalHub.Modules.Health.Api.Endpoints.RecordDailySteps;
using PersonalHub.Modules.Health.Api.Endpoints.RecordWeight;
using PersonalHub.Modules.Health.Api.Endpoints.UpdateStepGoal;

namespace PersonalHub.Modules.Health.Api.Endpoints;

/// <summary>Health modülünün HTTP yüzeyi; route sabiti tek yerde tutulur.</summary>
public static class HealthEndpoints
{
    private const string BaseRoute = "/api/v1/health";

    public static IEndpointRouteBuilder MapHealthEndpoints(this IEndpointRouteBuilder endpoints)
    {
        var health = endpoints.MapGroup(BaseRoute);
        health.AddEndpointFilter<RequestValidationEndpointFilter>();

        health.MapGet("", GetHealthSummaryEndpoint.HandleAsync).WithName("GetHealthSummary");
        health.MapPut("/settings/step-goal", UpdateStepGoalEndpoint.HandleAsync);
        health.MapPut("/steps", RecordDailyStepsEndpoint.HandleAsync);
        health.MapDelete("/steps/{id:guid}", DeleteDailyStepsEndpoint.HandleAsync);
        health.MapPost("/weights", RecordWeightEndpoint.HandleAsync);
        health.MapDelete("/weights/{id:guid}", DeleteWeightEndpoint.HandleAsync);

        return endpoints;
    }
}
