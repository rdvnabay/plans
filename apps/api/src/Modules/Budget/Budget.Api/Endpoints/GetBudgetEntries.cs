using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Budget.Api.Contracts;
using PersonalHub.Modules.Budget.Application.Queries.GetEntries;

namespace PersonalHub.Modules.Budget.Api.Endpoints;

internal sealed record GetBudgetEntriesRequest(BudgetScope Scope, DateOnly From, DateOnly To);

internal sealed class GetBudgetEntriesEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapGet("", HandleAsync)
            .WithName(BudgetEndpoints.GetEntriesRouteName);
    }

    private static async Task<IResult> HandleAsync(
        [AsParameters] GetBudgetEntriesRequest request,
        IQueryHandler<GetBudgetEntriesQuery, IReadOnlyList<BudgetEntryDto>> handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var query = new GetBudgetEntriesQuery(
            currentUser.Id,
            (int)request.Scope,
            request.From,
            request.To);

        var entries = await handler.HandleAsync(query, cancellationToken);
        return TypedResults.Ok(new { data = entries });
    }
}
