namespace PersonalHub.Modules.Goals.Application.Contracts;

public record GoalPeriodHistoryDto(string PeriodStart, int TargetMinutes, int CompletedMinutes, double ProgressPercent, bool IsCompleted);
