namespace PersonalHub.Modules.Health.Api.Contracts;

public sealed record RecordWeightRequest(DateTime MeasuredAt, decimal WeightKg, string? Note);
