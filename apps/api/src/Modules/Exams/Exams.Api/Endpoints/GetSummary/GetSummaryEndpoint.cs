using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Exams.Application.Queries.GetSummary;
using PersonalHub.Modules.Exams.Contracts;

namespace PersonalHub.Modules.Exams.Api.Endpoints.GetSummary;

internal static class GetSummaryEndpoint
{
    internal static async Task<IResult> HandleAsync(
        ExamType type,
        [FromServices] GetExamSummaryQueryHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var result = await handler.HandleAsync(
            new(currentUser.Id, type),
            cancellationToken);

        return Results.Ok(new { data = result });
    }
}