using PersonalHub.Modules.Exams.Application.Commands.UpdateGoal;
using PersonalHub.Modules.Exams.Application.Contracts;

namespace PersonalHub.Modules.Exams.Api.Endpoints;

internal sealed class UpdateGoalEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapPut("/goals/{goalId:guid}", HandleAsync);
    }

    private static async Task<IResult> HandleAsync(
        Guid goalId,
        UpdateExamGoalRequest request,
        ICommandHandler<UpdateExamGoalCommand, ExamGoalDto> handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var result = await handler.HandleAsync(
            new UpdateExamGoalCommand(
                currentUser.Id,
                goalId,
                request.Period,
                request.Metric,
                request.Scope,
                request.SubjectId,
                request.TopicId,
                request.TargetValue),
            cancellationToken);

        return TypedResults.Ok(new { data = result });
    }
}
