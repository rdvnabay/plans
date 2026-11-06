using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Sports.Application.Contracts;

namespace PersonalHub.Modules.Sports.Application.Queries.GetSportsAnalytics;

public sealed record GetSportsAnalyticsQuery(string UserId, AnalyticsTimeframe Timeframe) : IQuery<SportsAnalyticsResponse>;
