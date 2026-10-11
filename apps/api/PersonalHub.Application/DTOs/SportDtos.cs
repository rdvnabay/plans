namespace PersonalHub.Application.DTOs;

public record CreateSportSessionRequest(
    string Branch,
    int DurationMinutes,
    double? DistanceKm,
    int? CaloriesBurned,
    string? Notes,
    DateTime? SessionDate
);

public record SportSessionDto(
    Guid Id,
    string Branch,
    int DurationMinutes,
    double? DistanceKm,
    int? CaloriesBurned,
    string? Notes,
    DateTime SessionDate,
    DateTime CreatedAt
);

public record PersonalRecordDto(
    Guid Id,
    string Branch,
    string Title,
    double Value,
    string Unit,
    DateTime AchievedAt
);

public record BranchStatDto(
    string Branch,
    int TotalMinutes,
    int SessionCount,
    double Percentage
);

public record DailyActivityDto(
    string Date, // YYYY-MM-DD
    int TotalMinutes,
    int SessionCount
);

public record SportPeriodStatDto(
    string PeriodLabel,
    string DateRangeLabel,
    int TotalMinutes,
    int SessionCount,
    double TotalDistanceKm,
    int TotalCalories,
    List<SportSessionDto> Sessions
);

public record SportsPeriodMetricsDto(
    string Label,
    DateTime StartDate,
    DateTime EndDate,
    int TotalMinutes,
    int TotalSessions,
    double TotalDistanceKm,
    int TotalCalories,
    double AvgDurationMinutes,
    List<BranchStatDto> BranchBreakdown
);

public record SportsComparisonResponse(
    SportsPeriodMetricsDto PeriodA,
    SportsPeriodMetricsDto PeriodB,
    double MinutesDeltaPercent,
    double SessionsDeltaPercent,
    double DistanceDeltaPercent,
    double CaloriesDeltaPercent
);

public record SportsCalendarDayDto(
    string Date, // YYYY-MM-DD
    int TotalMinutes,
    int SessionCount,
    double TotalDistanceKm,
    int TotalCalories,
    List<SportSessionDto> Sessions
);

public record SportsCalendarResponse(
    int Year,
    int Month,
    int TotalMonthMinutes,
    int TotalMonthSessions,
    double TotalMonthDistanceKm,
    int TotalMonthCalories,
    List<SportsCalendarDayDto> Days
);

public record SportsAnalyticsResponse(
    string Timeframe,
    int TotalMinutes,
    int TotalSessions,
    double TotalDistanceKm,
    int TotalCalories,
    List<SportPeriodStatDto> Periods,
    List<BranchStatDto> BranchBreakdown
);

public record HuaweiSportImportItem(
    string? ActivityType,
    int? DurationMinutes,
    int? DurationSeconds,
    double? DistanceKm,
    double? DistanceMeters,
    int? Calories,
    DateTime? StartTime,
    string? Note
);

public record HuaweiSportImportRequest(
    List<HuaweiSportImportItem> Activities
);

public record SportsSummaryDto(
    int TotalMinutes,
    int TotalSessions,
    int CurrentWeekMinutes,
    int StreakDays,
    List<BranchStatDto> BranchBreakdown,
    List<PersonalRecordDto> PersonalRecords,
    List<DailyActivityDto> RecentActivityHeatmap,
    List<SportSessionDto> RecentSessions
);
