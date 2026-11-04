using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Exams.Application.Queries.GetAnalytics;
using PersonalHub.Modules.Exams.Contracts;

namespace PersonalHub.Modules.Exams.Api.Endpoints.GetAnalytics;

internal static class GetAnalyticsEndpoint
{
    internal static async Task<IResult> HandleAsync(
        ExamType type,
        [FromServices] GetExamAnalyticsQueryHandler handler,
        [FromServices] ICurrentUser currentUser,
        [FromQuery] AnalyticsTimeframe timeframe = AnalyticsTimeframe.Daily,
        CancellationToken cancellationToken = default)
    {
        var result = await handler.HandleAsync(
            new(currentUser.Id, type, timeframe),
            cancellationToken);

        return Results.Ok(new { data = result });
    }
}