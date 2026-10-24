namespace PersonalHub.Modules.Sports.Application.Contracts;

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
