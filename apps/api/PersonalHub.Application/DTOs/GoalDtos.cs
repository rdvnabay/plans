namespace PersonalHub.Application.DTOs;

using System.ComponentModel.DataAnnotations;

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
    [Required, RegularExpression("^(exam|library|sports|islam|language|tech)$")] string ModuleKey,
    [Required, StringLength(200)] string Title,
    [Required, RegularExpression("^(weekly|monthly)$")] string PeriodType,
    [Range(1, 100000)] int TargetMinutes
);

public record UpdateGoalRequest(
    [Required, StringLength(200)] string Title,
    [Required, RegularExpression("^(weekly|monthly)$")] string PeriodType,
    [Range(1, 100000)] int TargetMinutes
);

public record GoalListResponse(
    List<GoalDto> Goals,
    int TotalGoals,
    int CompletedGoals
);
