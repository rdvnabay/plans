namespace PersonalHub.Modules.Goals.Application.Contracts;

public record CreateGoalRequest(string ModuleKey, string Title, string PeriodType, int TargetMinutes);
