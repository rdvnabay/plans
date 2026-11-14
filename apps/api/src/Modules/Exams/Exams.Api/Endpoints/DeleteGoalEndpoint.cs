using PersonalHub.Modules.Exams.Application.Commands.DeleteGoal;

namespace PersonalHub.Modules.Exams.Api.Endpoints;

internal sealed class DeleteGoalEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapDelete("/goals/{goalId:guid}", HandleAsync);
    }

    private static async Task<IResult> HandleAsync(
        Guid goalId,
        ICommandHandler<DeleteExamGoalCommand> handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(
            new DeleteExamGoalCommand(currentUser.Id, goalId),
            cancellationToken);

        return TypedResults.NoContent();
    }
}
