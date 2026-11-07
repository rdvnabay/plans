using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Application.Exceptions;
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
        string type,
        IQueryHandler<GetExamAnalyticsQuery, ExamAnalyticsResponse> handler,
        ICurrentUser currentUser,
        [FromQuery] string? timeframe = null,
        CancellationToken cancellationToken = default)
    {
        var examType = ExamTypeParser.Parse(type);

        var parsedTimeframe = AnalyticsTimeframe.Daily;
        if (!string.IsNullOrEmpty(timeframe)
            && (!Enum.TryParse(timeframe, ignoreCase: true, out parsedTimeframe) || !Enum.IsDefined(parsedTimeframe)))
        {
            throw new UseCaseValidationException(new Dictionary<string, string[]>
            {
                ["timeframe"] = ["Gönderilen değer geçersiz."]
            });
        }

        var result = await handler.HandleAsync(
            new GetExamAnalyticsQuery(currentUser.Id, examType, parsedTimeframe),
            cancellationToken);

        return TypedResults.Ok(new { data = result });
    }
}
