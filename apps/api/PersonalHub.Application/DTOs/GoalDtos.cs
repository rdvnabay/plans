namespace PersonalHub.Application.DTOs;

public record GoalDto(
    string Id,
    string ModuleKey,
    string ModuleName,
    string Title,
    string PeriodType,        // "weekly" | "monthly"
    int TargetMinutes,
    int CurrentMinutes,
    double ProgressPercent,
    bool IsCompleted,
    string CreatedAt
);

public record CreateGoalRequest(
    string ModuleKey,
    string Title,
    string PeriodType,
    int TargetMinutes
);

public record UpdateGoalRequest(
    string Title,
    string PeriodType,
    int TargetMinutes
);

public record GoalListResponse(
    List<GoalDto> Goals,
    int TotalGoals,
    int CompletedGoals
);
