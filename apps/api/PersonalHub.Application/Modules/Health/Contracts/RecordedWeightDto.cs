namespace PersonalHub.Application.Modules.Health.Contracts;

public sealed record RecordedWeightDto(Guid Id, DateTime MeasuredAt, decimal WeightKg, string? Note);
