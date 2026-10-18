namespace PersonalHub.Application.Modules.Goals.Contracts;

public record CreateGoalRequest(string ModuleKey, string Title, string PeriodType, int TargetMinutes);
