namespace PersonalHub.Modules.Health.Application.Contracts;

public sealed record HealthSummaryDto(IReadOnlyList<DailyStepCountDto> Steps, IReadOnlyList<WeightMeasurementDto> Weights, int StepGoal);
