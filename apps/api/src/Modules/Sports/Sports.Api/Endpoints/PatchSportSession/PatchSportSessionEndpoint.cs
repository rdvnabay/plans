using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Sports.Application.Commands.PatchSportSession;

namespace PersonalHub.Modules.Sports.Api.Endpoints.PatchSportSession;

internal static class PatchSportSessionEndpoint
{
    internal static async Task<IResult> HandleAsync(
        Guid id,
        [FromBody] PatchSportSessionRequest request,
        [FromServices] PatchSportSessionCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var updated = await handler.HandleAsync(
            new PatchSportSessionCommand(
                currentUser.Id,
                id,
                request.Branch,
                request.BranchSpecified,
                request.DurationMinutes,
                request.DurationMinutesSpecified,
                request.DistanceKm,
                request.DistanceKmSpecified,
                request.CaloriesBurned,
                request.CaloriesBurnedSpecified,
                request.Notes,
                request.NotesSpecified,
                request.SessionDate,
                request.SessionDateSpecified),
            cancellationToken);

        return Results.Ok(new { data = updated });
    }
}