namespace PersonalHub.Modules.Health.Application.Contracts;

public sealed record RecordedWeightDto(Guid Id, DateTime MeasuredAt, decimal WeightKg, string? Note);
