namespace PersonalHub.Modules.Health.Application.Commands.RecordWeight;

public sealed record RecordWeightCommand(
    string UserId,
    DateTime MeasuredAt,
    decimal WeightKg,
    string? Note);
