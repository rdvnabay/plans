using PersonalHub.Application.Modules.Health.Contracts;

namespace PersonalHub.Application.Modules.Health.Commands.RecordWeight;

public sealed record RecordWeightCommand(string UserId, RecordWeightRequest Request);
