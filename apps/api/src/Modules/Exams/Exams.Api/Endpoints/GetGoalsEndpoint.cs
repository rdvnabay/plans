using PersonalHub.Modules.Exams.Application.Contracts;
using PersonalHub.Modules.Exams.Application.Queries.GetGoals;

namespace PersonalHub.Modules.Exams.Api.Endpoints;

internal sealed class GetGoalsEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapGet("/{type}/goals", HandleAsync)
            .WithName(ExamsEndpoints.GoalsRoute);
    }

    private static async Task<IResult> HandleAsync(
        string type,
        IQueryHandler<GetExamGoalsQuery, IReadOnlyList<ExamGoalDto>> handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var examType = ExamTypeParser.Parse(type);

        var result = await handler.HandleAsync(
            new GetExamGoalsQuery(currentUser.Id, examType),
            cancellationToken);

        return TypedResults.Ok(new { data = result });
    }
}
