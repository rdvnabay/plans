namespace PersonalHub.Application.Modules.Sports.Contracts;

public record SportsAnalyticsResponse(
    string Timeframe,
    int TotalMinutes,
    int TotalSessions,
    double TotalDistanceKm,
    int TotalCalories,
    int ActiveDays,
    List<SportPeriodStatDto> Periods,
    List<BranchStatDto> BranchBreakdown
);
