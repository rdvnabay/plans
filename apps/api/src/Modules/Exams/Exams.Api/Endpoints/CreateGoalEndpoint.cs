using PersonalHub.Modules.Exams.Application.Commands.CreateGoal;
using PersonalHub.Modules.Exams.Application.Contracts;

namespace PersonalHub.Modules.Exams.Api.Endpoints;

internal sealed class CreateGoalEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapPost("/goals", HandleAsync);
    }

    private static async Task<IResult> HandleAsync(
        CreateExamGoalRequest request,
        ICommandHandler<CreateExamGoalCommand, ExamGoalDto> handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var result = await handler.HandleAsync(
            new CreateExamGoalCommand(
                currentUser.Id,
                request.ExamType,
                request.Period,
                request.Metric,
                request.Scope,
                request.SubjectId,
                request.TopicId,
                request.TargetValue),
            cancellationToken);

        return TypedResults.CreatedAtRoute(
            new { data = result },
            ExamsEndpoints.GoalsRoute,
            new { type = result.ExamType.ToString().ToLowerInvariant() });
    }
}
