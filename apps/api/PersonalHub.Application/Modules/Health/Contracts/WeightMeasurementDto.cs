namespace PersonalHub.Application.Modules.Health.Contracts;

public sealed record WeightMeasurementDto(Guid Id, string UserId, DateTime MeasuredAt, decimal WeightKg, string? Note);
