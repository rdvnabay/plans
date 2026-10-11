using PersonalHub.Application.DTOs;

namespace PersonalHub.Application.Modules.Goals.Commands.CreateGoal;

public sealed record CreateGoalCommand(string UserId, CreateGoalRequest Request);
