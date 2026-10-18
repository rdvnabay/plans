namespace PersonalHub.Application.Modules.Goals.Contracts;

public record GoalPeriodHistoryDto(string PeriodStart, int TargetMinutes, int CompletedMinutes, double ProgressPercent, bool IsCompleted);
