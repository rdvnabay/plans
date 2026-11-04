using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Exams.Application.Commands.UpdateSubject;

namespace PersonalHub.Modules.Exams.Api.Endpoints.UpdateSubject;

internal static class UpdateSubjectEndpoint
{
    internal static async Task<IResult> HandleAsync(
        string subjectId,
        [FromBody] UpdateSubjectRequest request,
        [FromServices] UpdateExamSubjectCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var result = await handler.HandleAsync(
            new(subjectId, currentUser.Id, request.Name, request.Icon),
            cancellationToken);

        return Results.Ok(new { data = result });
    }
}