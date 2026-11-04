using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Sports.Application.Commands.RecordSportSession;

namespace PersonalHub.Modules.Sports.Api.Endpoints.RecordSportSession;

internal static class RecordSportSessionEndpoint
{
    internal static async Task<IResult> HandleAsync(
        [FromBody] RecordSportSessionRequest request,
        [FromServices] RecordSportSessionCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var created = await handler.HandleAsync(
            new RecordSportSessionCommand(
                currentUser.Id,
                request.Branch,
                request.DurationMinutes,
                request.DistanceKm,
                request.CaloriesBurned,
                request.Notes,
                request.SessionDate,
                request.PlanBlockId),
            cancellationToken);

        return Results.CreatedAtRoute(
            "GetSportsSummary",
            routeValues: null,
            new { data = created });
    }
}