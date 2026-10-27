namespace PersonalHub.Modules.Health.Application.Contracts;

public sealed record WeightMeasurementDto(Guid Id, string UserId, DateTime MeasuredAt, decimal WeightKg, string? Note);
