using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.Modules.Exams.Application.Commands.AddSubject;
using PersonalHub.Modules.Exams.Contracts;

namespace PersonalHub.Modules.Exams.Api.Endpoints.AddSubject;

internal static class AddSubjectEndpoint
{
    internal static async Task<IResult> HandleAsync(
        ExamType type,
        [FromBody] AddSubjectRequest request,
        [FromServices] AddExamSubjectCommandHandler handler,
        CancellationToken cancellationToken)
    {
        var result = await handler.HandleAsync(
            new(type, request.Name, request.Icon),
            cancellationToken);

        return Results.CreatedAtRoute(
            ExamsEndpoints.CurriculumRoute,
            new { type },
            new { data = result });
    }
}