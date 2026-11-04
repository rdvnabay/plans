using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.StudySessions.Application.Commands.AdjustStudySession;

namespace PersonalHub.Modules.StudySessions.Api.Endpoints.AdjustStudySession;

internal static class AdjustStudySessionEndpoint
{
    internal static async Task<IResult> HandleAsync(
        Guid id,
        [FromBody] AdjustStudySessionRequest request,
        [FromServices] AdjustStudySessionCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(
            new AdjustStudySessionCommand(
                currentUser.Id,
                id,
                request.SessionDate,
                request.DurationMinutes,
                request.SubjectName,
                request.StartPage,
                request.EndPage,
                request.Notes),
            cancellationToken);

        return Results.NoContent();
    }
}