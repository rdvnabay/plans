using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Goals.Application.Contracts;

namespace PersonalHub.Modules.Goals.Application.Queries.GetGoals;

public sealed record GetGoalsQuery(string UserId) : IQuery<GoalListResponse>;
