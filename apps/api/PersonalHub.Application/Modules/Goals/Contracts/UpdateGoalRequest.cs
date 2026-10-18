namespace PersonalHub.Application.Modules.Goals.Contracts;

public record UpdateGoalRequest(string Title, string PeriodType, int TargetMinutes);
