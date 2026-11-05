using PersonalHub.Modules.Exams.Application.Queries.GetMockExams;
using PersonalHub.Modules.Exams.Contracts;

namespace PersonalHub.Modules.Exams.Api.Endpoints;

internal sealed class GetMockExamsEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapGet("/{type}/mock-exams", HandleAsync)
            .WithName(ExamsEndpoints.MockExamsRoute);
    }

    private static async Task<IResult> HandleAsync(
        ExamType type,
        GetMockExamsQueryHandler handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var result = await handler.HandleAsync(new(currentUser.Id, type), cancellationToken);
        return TypedResults.Ok(new { data = result });
    }
}
