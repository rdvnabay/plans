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
        GetExamSummaryQueryHandler handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var result = await handler.HandleAsync(new(currentUser.Id, type), cancellationToken);
        return TypedResults.Ok(new { data = result });
    }
}
