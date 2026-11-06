using PersonalHub.Modules.RecurringPlans.Application.Contracts;
using PersonalHub.Modules.RecurringPlans.Application.Queries.GetRecurringPlans;

namespace PersonalHub.Modules.RecurringPlans.Api.Endpoints;

internal sealed class GetRecurringPlansEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapGet("", HandleAsync);
    }

    private static async Task<IResult> HandleAsync(
        IQueryHandler<GetRecurringPlansQuery, IReadOnlyList<RecurringPlanDto>> handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var plans = await handler.HandleAsync(
            new GetRecurringPlansQuery(currentUser.Id),
            cancellationToken);

        return Results.Ok(new { data = plans });
    }
}
