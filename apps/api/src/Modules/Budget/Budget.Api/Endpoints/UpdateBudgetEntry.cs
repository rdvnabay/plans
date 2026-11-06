using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Budget.Api.Contracts;
using PersonalHub.Modules.Budget.Application.Commands.UpdateEntry;

namespace PersonalHub.Modules.Budget.Api.Endpoints;

internal sealed record UpdateBudgetEntryRequest(
    BudgetScope Scope,
    BudgetEntryType Type,
    decimal Amount,
    string Category,
    string? Description,
    DateOnly EntryDate,
    string? MemberName);

internal sealed class UpdateBudgetEntryEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapPut("/{id:guid}", HandleAsync);
    }

    private static async Task<IResult> HandleAsync(
        Guid id,
        UpdateBudgetEntryRequest request,
        ICommandHandler<UpdateBudgetEntryCommand, BudgetEntryDto> handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var command = new UpdateBudgetEntryCommand(
            currentUser.Id,
            id,
            (int)request.Scope,
            (int)request.Type,
            request.Amount,
            request.Category,
            request.Description,
            request.EntryDate,
            request.MemberName);

        var entry = await handler.HandleAsync(command, cancellationToken);
        return TypedResults.Ok(new { data = entry });
    }
}
