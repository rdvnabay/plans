namespace PersonalHub.Application.Modules.Health.Queries.GetHealthSummary;

public sealed record GetHealthSummaryQuery(string UserId, DateOnly? From, DateOnly? To);
