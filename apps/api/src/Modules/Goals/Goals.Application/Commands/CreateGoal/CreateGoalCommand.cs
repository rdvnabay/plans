using PersonalHub.Modules.Goals.Application.Contracts;

namespace PersonalHub.Modules.Goals.Application.Commands.CreateGoal;

public sealed record CreateGoalCommand(string UserId, CreateGoalRequest Request);
