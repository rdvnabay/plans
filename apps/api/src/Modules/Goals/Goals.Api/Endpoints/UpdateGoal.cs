using PersonalHub.Modules.Goals.Application.Commands.UpdateGoal;

namespace PersonalHub.Modules.Goals.Api.Endpoints;

internal sealed record UpdateGoalRequest(string Title, string PeriodType, int TargetMinutes);

internal sealed class UpdateGoalEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app) => app.MapPut("/{id:guid}", HandleAsync);

    private static async Task<IResult> HandleAsync(Guid id, UpdateGoalRequest request, UpdateGoalCommandHandler handler, ICurrentUser currentUser, CancellationToken cancellationToken)
    {
        var result = await handler.HandleAsync(new UpdateGoalCommand(currentUser.Id, id, request.Title, request.PeriodType, request.TargetMinutes), cancellationToken);
        return TypedResults.Ok(new { data = result });
    }
}
