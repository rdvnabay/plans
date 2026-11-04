using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Routing;
using PersonalHub.BuildingBlocks.Validation;
using PersonalHub.Modules.Islam.Api.Endpoints.PrayerTracking.GetPrayerTracking;
using PersonalHub.Modules.Islam.Api.Endpoints.PrayerTracking.UpsertPrayerTracking;

namespace PersonalHub.Modules.Islam.Api.Endpoints.PrayerTracking;

public static class PrayerTrackingEndpoints
{
    public static IEndpointRouteBuilder MapPrayerTrackingEndpoints(this IEndpointRouteBuilder endpoints)
    {
        var group = endpoints
            .MapGroup("/api/v1/islam/prayer-tracking")
            .WithTags("Islam - Prayer Tracking")
            .AddEndpointFilter<RequestValidationEndpointFilter>();

        group.MapGet("", GetPrayerTrackingEndpoint.HandleAsync);
        group.MapPut("", UpsertPrayerTrackingEndpoint.HandleAsync);

        return endpoints;
    }
}
