namespace PersonalHub.Application.Modules.Health.Commands.DeleteWeight;

public sealed record DeleteWeightCommand(string UserId, Guid WeightId);
