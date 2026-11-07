using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Budget.Application.Contracts;

namespace PersonalHub.Modules.Budget.Application.Commands.CreateEntry;

public sealed record CreateBudgetEntryCommand(
    string UserId,
    int Scope,
    int Type,
    decimal Amount,
    string Category,
    string? Description,
    DateOnly EntryDate,
    string? MemberName
) : ICommand<BudgetEntryDto>;
