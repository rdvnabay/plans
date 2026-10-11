using PersonalHub.Application.DTOs;

namespace PersonalHub.Application.Modules.Goals.Commands.UpdateGoal;

public sealed record UpdateGoalCommand(string UserId, Guid GoalId, UpdateGoalRequest Request);
