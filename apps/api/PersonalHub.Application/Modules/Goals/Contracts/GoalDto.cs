namespace PersonalHub.Application.Modules.Goals.Contracts;

public record GoalDto(
    string Id,
    string ModuleKey,
    string ModuleName,
    string Title,
    string PeriodType,
    int TargetMinutes,
    int CurrentMinutes,
    double ProgressPercent,
    bool IsCompleted,
    string CreatedAt,
    List<GoalPeriodHistoryDto> PeriodHistory);
