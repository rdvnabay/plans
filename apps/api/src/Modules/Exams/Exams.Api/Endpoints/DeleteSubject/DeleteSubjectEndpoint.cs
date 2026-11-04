using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.Modules.Exams.Application.Commands.DeleteSubject;

namespace PersonalHub.Modules.Exams.Api.Endpoints.DeleteSubject;

internal static class DeleteSubjectEndpoint
{
    internal static async Task<IResult> HandleAsync(
        string subjectId,
        [FromServices] DeleteExamSubjectCommandHandler handler,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(new(subjectId), cancellationToken);

        return Results.NoContent();
    }
}