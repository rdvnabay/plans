using PersonalHub.Application.Modules.Goals.Contracts;

namespace PersonalHub.Application.Modules.Goals.Commands.CreateGoal;

public sealed record CreateGoalCommand(string UserId, CreateGoalRequest Request);
