using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Budget.Api.Contracts;
using PersonalHub.Modules.Budget.Application.Commands.CreateEntry;

namespace PersonalHub.Modules.Budget.Api.Endpoints;

internal sealed record CreateBudgetEntryRequest(
    BudgetScope Scope,
    BudgetEntryType Type,
    decimal Amount,
    string Category,
    string? Description,
    DateOnly EntryDate,
    string? MemberName);

internal sealed class CreateBudgetEntryEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapPost("", HandleAsync);
    }

    private static async Task<IResult> HandleAsync(
        CreateBudgetEntryRequest request,
        ICommandHandler<CreateBudgetEntryCommand, BudgetEntryDto> handler,
        ICurrentUser currentUser,
        LinkGenerator links,
        HttpContext httpContext,
        CancellationToken cancellationToken)
    {
        var command = new CreateBudgetEntryCommand(
            currentUser.Id,
            (int)request.Scope,
            (int)request.Type,
            request.Amount,
            request.Category,
            request.Description,
            request.EntryDate,
            request.MemberName);

        var entry = await handler.HandleAsync(command, cancellationToken);
        var location = links.GetPathByName(
            httpContext,
            BudgetEndpoints.GetEntriesRouteName,
            new { scope = request.Scope, from = request.EntryDate, to = request.EntryDate });

        return TypedResults.Created(location, new { data = entry });
    }
}
