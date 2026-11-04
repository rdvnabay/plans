using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Islam.Application.Queries.GetPrayerTracking;

namespace PersonalHub.Modules.Islam.Api.Endpoints.PrayerTracking.GetPrayerTracking;

internal static class GetPrayerTrackingEndpoint
{
    internal static async Task<IResult> HandleAsync(
        [AsParameters] GetPrayerTrackingRequest request,
        [FromServices] GetPrayerTrackingQueryHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var result = await handler.HandleAsync(
            new GetPrayerTrackingQuery(currentUser.Id, request.From, request.To),
            cancellationToken);

        return Results.Ok(new { data = result });
    }
}
