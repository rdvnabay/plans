using PersonalHub.Modules.Goals.Application.Commands.CreateGoal;
using PersonalHub.Modules.Goals.Application.Contracts;

namespace PersonalHub.Modules.Goals.Api.Endpoints;

internal sealed record CreateGoalRequest(string ModuleKey, string Title, string PeriodType, int TargetMinutes);

internal sealed class CreateGoalEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app) => app.MapPost("", HandleAsync);

    private static async Task<IResult> HandleAsync(
        CreateGoalRequest request,
        ICommandHandler<CreateGoalCommand, GoalDto> handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var result = await handler.HandleAsync(
            new CreateGoalCommand(currentUser.Id, request.ModuleKey, request.Title, request.PeriodType, request.TargetMinutes),
            cancellationToken);

        return TypedResults.CreatedAtRoute(new { data = result }, GoalsEndpoints.GetGoalRouteName, new { id = result.Id });
    }
}
