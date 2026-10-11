namespace PersonalHub.Application.DTOs;

using System.ComponentModel.DataAnnotations;

public record CreateSportSessionRequest(
    [Required, StringLength(100)] string Branch,
    [Range(1, 1440)] int DurationMinutes,
    [Range(0, double.MaxValue)] double? DistanceKm,
    [Range(0, int.MaxValue)] int? CaloriesBurned,
    [StringLength(2000)] string? Notes,
    DateTime? SessionDate
);

public record UpdateSportSessionRequest(
    [Required, StringLength(100)] string Branch,
    [Range(1, 1440)] int DurationMinutes,
    [Range(0, double.MaxValue)] double? DistanceKm,
    [Range(0, int.MaxValue)] int? CaloriesBurned,
    [StringLength(2000)] string? Notes,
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
