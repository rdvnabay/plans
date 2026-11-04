using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.StudySessions.Application.Commands.UpdateExamStudySession;

namespace PersonalHub.Modules.StudySessions.Api.Endpoints.UpdateExamStudySession;

internal static class UpdateExamStudySessionEndpoint
{
    internal static async Task<IResult> HandleAsync(
        Guid id,
        [FromBody] UpdateExamStudySessionRequest request,
        [FromServices] UpdateExamStudySessionCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(
            new UpdateExamStudySessionCommand(
                currentUser.Id,
                id,
                request.DurationMinutes,
                request.CorrectCount,
                request.IncorrectCount,
                request.EmptyCount,
                request.Notes),
            cancellationToken);

        return Results.NoContent();
    }
}