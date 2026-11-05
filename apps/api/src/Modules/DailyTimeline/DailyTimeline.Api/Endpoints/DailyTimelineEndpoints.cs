namespace PersonalHub.Modules.DailyTimeline.Api;

public static class DailyTimelineEndpoints
{
    private const string BaseRoute = "/api/v1/daily-timeline";

    public static IEndpointRouteBuilder MapDailyTimelineEndpoints(this IEndpointRouteBuilder endpoints)
    {
        endpoints.MapGroup(BaseRoute)
            .WithTags("DailyTimeline")
            .MapEndpoints();

        return endpoints;
    }
}
