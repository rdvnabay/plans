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
