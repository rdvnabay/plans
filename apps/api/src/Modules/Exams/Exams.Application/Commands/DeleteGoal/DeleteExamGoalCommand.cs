using PersonalHub.BuildingBlocks.Application;

namespace PersonalHub.Modules.Exams.Application.Commands.DeleteGoal;

public sealed record DeleteExamGoalCommand(string UserId, Guid GoalId) : ICommand;
