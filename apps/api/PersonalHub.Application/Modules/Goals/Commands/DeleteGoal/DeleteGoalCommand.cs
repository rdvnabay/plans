namespace PersonalHub.Application.Modules.Goals.Commands.DeleteGoal;

public sealed record DeleteGoalCommand(string UserId, Guid GoalId);
