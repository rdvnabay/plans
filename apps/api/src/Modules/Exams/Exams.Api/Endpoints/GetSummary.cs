using PersonalHub.Modules.Exams.Application.Contracts;
using PersonalHub.Modules.Exams.Application.Queries.GetSummary;
using PersonalHub.Modules.Exams.Contracts;

namespace PersonalHub.Modules.Exams.Api.Endpoints;

internal sealed class GetSummaryEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapGet("/{type}/summary", HandleAsync);
    }

    private static async Task<IResult> HandleAsync(
        string type,
        IQueryHandler<GetExamSummaryQuery, ExamSummaryResponse> handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var examType = ExamTypeParser.Parse(type);

        var result = await handler.HandleAsync(
            new GetExamSummaryQuery(currentUser.Id, examType),
            cancellationToken);

        return TypedResults.Ok(new { data = result });
    }
}
