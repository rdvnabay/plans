namespace PersonalHub.Application.Modules.Goals.Queries.GetGoal;

public sealed record GetGoalQuery(string UserId, Guid GoalId);
