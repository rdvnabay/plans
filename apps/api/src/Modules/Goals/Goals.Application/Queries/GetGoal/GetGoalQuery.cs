using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Goals.Application.Contracts;

namespace PersonalHub.Modules.Goals.Application.Queries.GetGoal;

public sealed record GetGoalQuery(string UserId, Guid GoalId) : IQuery<GoalDto>;
