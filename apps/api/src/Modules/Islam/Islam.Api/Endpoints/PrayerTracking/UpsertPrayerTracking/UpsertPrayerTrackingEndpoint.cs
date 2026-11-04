using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Islam.Application.Commands.UpsertPrayerTracking;
using PersonalHub.Modules.Islam.Application.Contracts;

namespace PersonalHub.Modules.Islam.Api.Endpoints.PrayerTracking.UpsertPrayerTracking;

internal static class UpsertPrayerTrackingEndpoint
{
    internal static async Task<IResult> HandleAsync(
        [FromBody] UpsertPrayerTrackingRequest request,
        [FromServices] UpsertPrayerTrackingCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var result = await handler.HandleAsync(
            new UpsertPrayerTrackingCommand(currentUser.Id, request),
            cancellationToken);

        return Results.Ok(new { data = result });
    }
}
