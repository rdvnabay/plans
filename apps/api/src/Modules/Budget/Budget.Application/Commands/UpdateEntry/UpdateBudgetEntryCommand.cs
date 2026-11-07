using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Budget.Application.Contracts;

namespace PersonalHub.Modules.Budget.Application.Commands.UpdateEntry;

public sealed record UpdateBudgetEntryCommand(
    string UserId,
    Guid EntryId,
    int Scope,
    int Type,
    decimal Amount,
    string Category,
    string? Description,
    DateOnly EntryDate,
    string? MemberName
) : ICommand<BudgetEntryDto>;
