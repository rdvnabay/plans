using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Budget.Application.Contracts;

namespace PersonalHub.Modules.Budget.Application.Queries.GetEntries;

public sealed record GetBudgetEntriesQuery(
    string UserId,
    int Scope,
    DateOnly From,
    DateOnly To) : IQuery<IReadOnlyList<BudgetEntryDto>>;
