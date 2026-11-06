using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Sports.Application.Contracts;

namespace PersonalHub.Modules.Sports.Application.Queries.GetSportsSummary;

public sealed record GetSportsSummaryQuery(string UserId) : IQuery<SportsSummaryDto>;
