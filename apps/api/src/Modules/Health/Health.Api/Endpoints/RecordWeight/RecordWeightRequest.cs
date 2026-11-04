namespace PersonalHub.Modules.Health.Api.Endpoints.RecordWeight;

public sealed record RecordWeightRequest(DateTime MeasuredAt, decimal WeightKg, string? Note);
