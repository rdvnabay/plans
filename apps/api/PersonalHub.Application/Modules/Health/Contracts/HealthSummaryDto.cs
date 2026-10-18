namespace PersonalHub.Application.Modules.Health.Contracts;

public sealed record HealthSummaryDto(IReadOnlyList<DailyStepCountDto> Steps, IReadOnlyList<WeightMeasurementDto> Weights, int StepGoal);
