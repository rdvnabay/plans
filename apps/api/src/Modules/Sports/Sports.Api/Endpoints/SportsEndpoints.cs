using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Routing;
using PersonalHub.BuildingBlocks.Validation;
using PersonalHub.Modules.Sports.Api.Endpoints.DeleteSportSession;
using PersonalHub.Modules.Sports.Api.Endpoints.GetSportsAnalytics;
using PersonalHub.Modules.Sports.Api.Endpoints.GetSportsCalendar;
using PersonalHub.Modules.Sports.Api.Endpoints.GetSportsPreferences;
using PersonalHub.Modules.Sports.Api.Endpoints.GetSportsSummary;
using PersonalHub.Modules.Sports.Api.Endpoints.PatchSportSession;
using PersonalHub.Modules.Sports.Api.Endpoints.RecordSportSession;
using PersonalHub.Modules.Sports.Api.Endpoints.UpdateSportSession;
using PersonalHub.Modules.Sports.Api.Endpoints.UpdateSportsPreferences;

namespace PersonalHub.Modules.Sports.Api.Endpoints;

public static class SportsEndpoints
{
    private const string BaseRoute = "/api/v1/sports";

    public static IEndpointRouteBuilder MapSportsEndpoints(this IEndpointRouteBuilder endpoints)
    {
        var sports = endpoints.MapGroup(BaseRoute);
        sports.AddEndpointFilter<RequestValidationEndpointFilter>();

        sports.MapGet("", GetSportsSummaryEndpoint.HandleAsync).WithName("GetSportsSummary");
        sports.MapGet("/preferences", GetSportsPreferencesEndpoint.HandleAsync);
        sports.MapPut("/preferences", UpdateSportsPreferencesEndpoint.HandleAsync);
        sports.MapPost("/sessions", RecordSportSessionEndpoint.HandleAsync);
        sports.MapPut("/sessions/{id:guid}", UpdateSportSessionEndpoint.HandleAsync);
        sports.MapPatch("/sessions/{id:guid}", PatchSportSessionEndpoint.HandleAsync);
        sports.MapGet("/analytics", GetSportsAnalyticsEndpoint.HandleAsync);
        sports.MapGet("/calendar", GetSportsCalendarEndpoint.HandleAsync);
        sports.MapDelete("/sessions/{id:guid}", DeleteSportSessionEndpoint.HandleAsync);

        return endpoints;
    }
}