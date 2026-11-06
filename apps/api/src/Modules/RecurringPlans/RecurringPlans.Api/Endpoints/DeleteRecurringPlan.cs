using PersonalHub.Modules.RecurringPlans.Application.Commands.DeleteRecurringPlanFrom;
using PersonalHub.Modules.RecurringPlans.Application.Contracts;

namespace PersonalHub.Modules.RecurringPlans.Api.Endpoints;

internal sealed class DeleteRecurringPlanEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapDelete("/{id:guid}", HandleAsync);
    }

    private static async Task<IResult> HandleAsync(
        Guid id,
        DateOnly? from,
        ICommandHandler<DeleteRecurringPlanFromCommand, RecurringPlanChangeDto> handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(
            new DeleteRecurringPlanFromCommand(currentUser.Id, id, from),
            cancellationToken);

        return Results.NoContent();
    }
}
