using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Health.Application.Contracts;

namespace PersonalHub.Modules.Health.Application.Queries.GetHealthSummary;

public sealed record GetHealthSummaryQuery(string UserId, DateOnly? From, DateOnly? To) : IQuery<HealthSummaryDto>;
