namespace PersonalHub.Application.Modules.Health.Contracts;

public sealed record RecordWeightRequest(DateTime MeasuredAt, decimal WeightKg, string? Note);
