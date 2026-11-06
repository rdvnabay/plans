using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Health.Application.Contracts;

namespace PersonalHub.Modules.Health.Application.Commands.RecordWeight;

public sealed record RecordWeightCommand(
    string UserId,
    DateTime MeasuredAt,
    decimal WeightKg,
    string? Note) : ICommand<RecordedWeightDto>;
