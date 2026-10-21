using PersonalHub.Application.Time;

namespace PersonalHub.Application.Modules.Sports.Queries.GetSportsAnalytics;

public sealed record GetSportsAnalyticsQuery(string UserId, AnalyticsTimeframe Timeframe);
