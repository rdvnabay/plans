namespace PersonalHub.Application.Modules.Dashboard.Contracts;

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
