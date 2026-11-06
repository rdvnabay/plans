using PersonalHub.Modules.Goals.Application.Contracts;
using PersonalHub.Modules.Goals.Application.Queries.GetGoals;

namespace PersonalHub.Modules.Goals.Api.Endpoints;

internal sealed class GetGoalsEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app) => app.MapGet("", HandleAsync);

    private static async Task<IResult> HandleAsync(
        IQueryHandler<GetGoalsQuery, GoalListResponse> handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var result = await handler.HandleAsync(new GetGoalsQuery(currentUser.Id), cancellationToken);
        return TypedResults.Ok(new { data = result });
    }
}
