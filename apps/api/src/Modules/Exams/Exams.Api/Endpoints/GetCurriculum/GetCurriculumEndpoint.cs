using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Exams.Application.Queries.GetCurriculum;
using PersonalHub.Modules.Exams.Contracts;

namespace PersonalHub.Modules.Exams.Api.Endpoints.GetCurriculum;

internal static class GetCurriculumEndpoint
{
    internal static async Task<IResult> HandleAsync(
        ExamType type,
        [FromServices] GetExamCurriculumQueryHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var result = await handler.HandleAsync(
            new(type, currentUser.Id),
            cancellationToken);

        return Results.Ok(new { data = result });
    }
}