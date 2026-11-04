using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Sports.Application.Commands.UpdateSportSession;

namespace PersonalHub.Modules.Sports.Api.Endpoints.UpdateSportSession;

internal static class UpdateSportSessionEndpoint
{
    internal static async Task<IResult> HandleAsync(
        Guid id,
        [FromBody] UpdateSportSessionRequest request,
        [FromServices] UpdateSportSessionCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var updated = await handler.HandleAsync(
            new UpdateSportSessionCommand(
                currentUser.Id,
                id,
                request.Branch,
                request.DurationMinutes,
                request.DistanceKm,
                request.CaloriesBurned,
                request.Notes,
                request.SessionDate),
            cancellationToken);

        return Results.Ok(new { data = updated });
    }
}