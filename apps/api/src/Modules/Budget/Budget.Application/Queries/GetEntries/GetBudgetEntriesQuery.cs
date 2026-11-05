namespace PersonalHub.Modules.Budget.Application.Queries.GetEntries;

public sealed record GetBudgetEntriesQuery(
    string UserId,
    int Scope,
    DateOnly From,
    DateOnly To);
