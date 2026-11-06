using Microsoft.AspNetCore.Mvc;
using PersonalHub.Modules.Exams.Application.Contracts;
using PersonalHub.Modules.Exams.Application.Queries.GetAnalytics;
using PersonalHub.Modules.Exams.Contracts;

namespace PersonalHub.Modules.Exams.Api.Endpoints;

internal sealed class GetAnalyticsEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapGet("/{type}/analytics", HandleAsync);
    }

    private static async Task<IResult> HandleAsync(
        ExamType type,
        IQueryHandler<GetExamAnalyticsQuery, ExamAnalyticsResponse> handler,
        ICurrentUser currentUser,
        [FromQuery] AnalyticsTimeframe timeframe = AnalyticsTimeframe.Daily,
        CancellationToken cancellationToken = default)
    {
        var result = await handler.HandleAsync(
            new GetExamAnalyticsQuery(currentUser.Id, type, timeframe),
            cancellationToken);

        return TypedResults.Ok(new { data = result });
    }
}
