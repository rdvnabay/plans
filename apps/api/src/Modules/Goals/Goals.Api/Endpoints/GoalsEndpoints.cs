namespace PersonalHub.Modules.Goals.Api.Endpoints;

public static class GoalsEndpoints
{
    public const string GetGoalRouteName = "GetGoal";

    public static IEndpointRouteBuilder MapGoalsEndpoints(this IEndpointRouteBuilder endpoints)
    {
        var goals = endpoints.MapGroup("/api/v1/goals").WithTags("Goals");
        goals.MapEndpoints(typeof(GoalsEndpoints).Assembly);
        return endpoints;
    }
}
