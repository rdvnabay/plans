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

public record GoalPeriodHistoryDto(string PeriodStart, int TargetMinutes, int CompletedMinutes, double ProgressPercent, bool IsCompleted);

public record CreateGoalRequest(string ModuleKey, string Title, string PeriodType, int TargetMinutes);
public record UpdateGoalRequest(string Title, string PeriodType, int TargetMinutes);
public record GoalListResponse(List<GoalDto> Goals, int TotalGoals, int CompletedGoals);
