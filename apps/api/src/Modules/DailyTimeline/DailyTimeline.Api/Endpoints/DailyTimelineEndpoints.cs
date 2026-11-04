using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Routing;
using PersonalHub.BuildingBlocks.Validation;
using PersonalHub.Modules.DailyTimeline.Api.Endpoints.AddDailyTimelineActivity;
using PersonalHub.Modules.DailyTimeline.Api.Endpoints.DeleteDailyTimelineActivity;
using PersonalHub.Modules.DailyTimeline.Api.Endpoints.GetDailyTimelineDay;
using PersonalHub.Modules.DailyTimeline.Api.Endpoints.SaveDailyTimelineDay;
using PersonalHub.Modules.DailyTimeline.Api.Endpoints.UpdateDailyTimelineActivity;

namespace PersonalHub.Modules.DailyTimeline.Api.Endpoints;

/// <summary>DailyTimeline modülünün HTTP endpoint kayıtları.</summary>
public static class DailyTimelineEndpoints
{
    private const string BaseRoute = "/api/v1/daily-timeline";

    public static IEndpointRouteBuilder MapDailyTimelineEndpoints(this IEndpointRouteBuilder endpoints)
    {
        var dailyTimeline = endpoints
            .MapGroup(BaseRoute)
            .WithTags("DailyTimeline")
            .AddEndpointFilter<RequestValidationEndpointFilter>();

        dailyTimeline.MapGet("/{date}", GetDailyTimelineDayEndpoint.HandleAsync);
        dailyTimeline.MapPut("/{date}", SaveDailyTimelineDayEndpoint.HandleAsync);
        dailyTimeline.MapPost("/{date}/activities", AddDailyTimelineActivityEndpoint.HandleAsync);
        dailyTimeline.MapPut("/{date}/activities/{activityId:guid}", UpdateDailyTimelineActivityEndpoint.HandleAsync);
        dailyTimeline.MapDelete("/{date}/activities/{activityId:guid}", DeleteDailyTimelineActivityEndpoint.HandleAsync);

        return endpoints;
    }
}