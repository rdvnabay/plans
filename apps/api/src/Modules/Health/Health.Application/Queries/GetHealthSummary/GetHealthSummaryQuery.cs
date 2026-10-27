namespace PersonalHub.Modules.Health.Application.Queries.GetHealthSummary;

public sealed record GetHealthSummaryQuery(string UserId, DateOnly? From, DateOnly? To);
