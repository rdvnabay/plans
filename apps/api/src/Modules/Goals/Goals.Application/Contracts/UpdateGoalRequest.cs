namespace PersonalHub.Modules.Goals.Application.Contracts;

public record UpdateGoalRequest(string Title, string PeriodType, int TargetMinutes);
