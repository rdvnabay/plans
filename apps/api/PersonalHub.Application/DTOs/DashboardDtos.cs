using PersonalHub.Domain.Enums;

namespace PersonalHub.Application.DTOs;

public record ModuleTimeDistributionDto(
    string ModuleName,
    string ModuleKey,
    string Color,
    int TotalMinutes,
    int SessionCount,
    double Percentage
);

public record DailyActivityDistributionDto(
    string Date,
    string DayLabel,
    int TotalMinutes,
    int SessionCount
);

public record RecentActivityItemDto(
    Guid Id,
    string ModuleKey,
    string ModuleName,
    string SubjectName,
    int DurationMinutes,
    int? CorrectCount,
    int? IncorrectCount,
    int? TotalCount,
    double? NetScore,
    string? Notes,
    DateTime CreatedAt
);

public record LifeBalanceRadarDto(
    string Dimension,       // e.g. "Akademik (Sınav)", "Entelektüel (Kitap)", "Dil & Hafıza", "Fiziksel (Spor)", "Manevi (İslam)", "Mesleki (Yazılım)"
    int Score,              // 0-100
    int Minutes
);

public record DashboardSummaryDto(
    int TotalMinutesOverall,
    int TotalSessionsOverall,
    int CurrentWeekMinutes,
    int TodayMinutes,
    int ActiveStreakDays,
    string TopModuleKey,
    string TopModuleName,
    List<ModuleTimeDistributionDto> ModuleBreakdown,
    List<DailyActivityDistributionDto> Last7DaysTrend,
    List<LifeBalanceRadarDto> LifeBalanceRadar,
    List<RecentActivityItemDto> RecentActivities
);
