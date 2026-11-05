using PersonalHub.BuildingBlocks.Validation;

namespace PersonalHub.Modules.DailyTimeline.Api;

public static class DailyTimelineEndpoints
{
    private const string BaseRoute = "/api/v1/daily-timeline";

    public static IEndpointRouteBuilder MapDailyTimelineEndpoints(this IEndpointRouteBuilder endpoints)
    {
        var dailyTimeline = endpoints.MapGroup(BaseRoute);
        dailyTimeline.AddEndpointFilter<RequestValidationEndpointFilter>();
        dailyTimeline.MapEndpoints();

        return endpoints;
    }
}
