namespace PersonalHub.Modules.Goals.Application.Queries.GetGoal;

public sealed record GetGoalQuery(string UserId, Guid GoalId);
