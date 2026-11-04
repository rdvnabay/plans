using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Exams.Application.Queries.GetMockExams;
using PersonalHub.Modules.Exams.Contracts;

namespace PersonalHub.Modules.Exams.Api.Endpoints.GetMockExams;

internal static class GetMockExamsEndpoint
{
    internal static async Task<IResult> HandleAsync(
        ExamType type,
        [FromServices] GetMockExamsQueryHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var result = await handler.HandleAsync(
            new(currentUser.Id, type),
            cancellationToken);

        return Results.Ok(new { data = result });
    }
}