using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Routing;
using PersonalHub.BuildingBlocks.Validation;
using PersonalHub.Modules.Goals.Api.Endpoints.CreateGoal;
using PersonalHub.Modules.Goals.Api.Endpoints.DeleteGoal;
using PersonalHub.Modules.Goals.Api.Endpoints.GetGoal;
using PersonalHub.Modules.Goals.Api.Endpoints.GetGoals;
using PersonalHub.Modules.Goals.Api.Endpoints.UpdateGoal;

namespace PersonalHub.Modules.Goals.Api.Endpoints;

public static class GoalsEndpoints
{
    public const string GetGoalRouteName = "GetGoal";

    public static IEndpointRouteBuilder MapGoalsEndpoints(this IEndpointRouteBuilder endpoints)
    {
        var group = endpoints
            .MapGroup("/api/v1/goals")
            .WithTags("Goals")
            .AddEndpointFilter<RequestValidationEndpointFilter>();

        group.MapGet("", GetGoalsEndpoint.HandleAsync);
        group.MapPost("", CreateGoalEndpoint.HandleAsync);
        group.MapGet("/{id:guid}", GetGoalEndpoint.HandleAsync)
            .WithName(GetGoalRouteName);
        group.MapPut("/{id:guid}", UpdateGoalEndpoint.HandleAsync);
        group.MapDelete("/{id:guid}", DeleteGoalEndpoint.HandleAsync);

        return endpoints;
    }
}
