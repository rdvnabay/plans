namespace PersonalHub.Modules.Sports.Application.Contracts;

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
