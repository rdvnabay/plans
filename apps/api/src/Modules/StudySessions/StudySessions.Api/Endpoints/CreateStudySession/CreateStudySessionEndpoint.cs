using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.StudySessions.Application.Commands.CreateStudySession;

namespace PersonalHub.Modules.StudySessions.Api.Endpoints.CreateStudySession;

internal static class CreateStudySessionEndpoint
{
    internal static async Task<IResult> HandleAsync(
        [FromBody] CreateStudySessionRequest request,
        [FromServices] CreateStudySessionCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var created = await handler.HandleAsync(
            new CreateStudySessionCommand(
                currentUser.Id,
                request.ModuleType,
                request.SubjectId,
                request.SubjectName,
                request.DurationMinutes,
                request.CorrectCount,
                request.IncorrectCount,
                request.EmptyCount,
                request.TotalCount,
                request.Notes,
                request.SessionDate,
                request.PlanBlockId),
            cancellationToken);

        return Results.Created(
            $"/api/v1/sessions/{created.Id}",
            new { data = created });
    }
}