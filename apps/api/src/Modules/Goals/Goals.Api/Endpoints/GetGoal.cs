using PersonalHub.Modules.Goals.Application.Contracts;
using PersonalHub.Modules.Goals.Application.Queries.GetGoal;

namespace PersonalHub.Modules.Goals.Api.Endpoints;

internal sealed class GetGoalEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app) => app.MapGet("/{id:guid}", HandleAsync).WithName(GoalsEndpoints.GetGoalRouteName);

    private static async Task<IResult> HandleAsync(
        Guid id,
        IQueryHandler<GetGoalQuery, GoalDto> handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var result = await handler.HandleAsync(new GetGoalQuery(currentUser.Id, id), cancellationToken);
        return TypedResults.Ok(new { data = result });
    }
}
