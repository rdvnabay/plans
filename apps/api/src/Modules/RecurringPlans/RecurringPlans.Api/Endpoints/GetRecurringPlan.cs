using PersonalHub.Modules.RecurringPlans.Application.Contracts;
using PersonalHub.Modules.RecurringPlans.Application.Queries.GetRecurringPlan;

namespace PersonalHub.Modules.RecurringPlans.Api.Endpoints;

internal sealed class GetRecurringPlanEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapGet("/{id:guid}", HandleAsync);
    }

    private static async Task<IResult> HandleAsync(
        Guid id,
        IQueryHandler<GetRecurringPlanQuery, RecurringPlanDto> handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var plan = await handler.HandleAsync(
            new GetRecurringPlanQuery(currentUser.Id, id),
            cancellationToken);

        return Results.Ok(new { data = plan });
    }
}
