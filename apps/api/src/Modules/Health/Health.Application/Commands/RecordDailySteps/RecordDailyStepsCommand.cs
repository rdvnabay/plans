using PersonalHub.BuildingBlocks.Application;

namespace PersonalHub.Modules.Health.Application.Commands.RecordDailySteps;

public sealed record RecordDailyStepsCommand(string UserId, DateOnly Date, int Steps) : ICommand;
