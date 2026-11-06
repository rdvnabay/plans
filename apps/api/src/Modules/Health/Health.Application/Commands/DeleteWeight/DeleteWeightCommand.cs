using PersonalHub.BuildingBlocks.Application;

namespace PersonalHub.Modules.Health.Application.Commands.DeleteWeight;

public sealed record DeleteWeightCommand(string UserId, Guid WeightId) : ICommand;
