namespace PersonalHub.Modules.Goals.Application.Commands.UpdateGoal;

public sealed record UpdateGoalCommand(string UserId, Guid GoalId, string Title, string PeriodType, int TargetMinutes);
