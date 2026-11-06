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
        ExamType type,
        IQueryHandler<GetExamSummaryQuery, ExamSummaryResponse> handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var result = await handler.HandleAsync(
            new GetExamSummaryQuery(currentUser.Id, type),
            cancellationToken);

        return TypedResults.Ok(new { data = result });
    }
}
