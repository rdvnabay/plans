using PersonalHub.BuildingBlocks.Application;

namespace PersonalHub.Modules.Health.Application;

/// <summary>Health modülünün kararlı hata kodları.</summary>
public static class HealthErrors
{
    public static readonly Error WeightMeasurementNotFound =
        new("Health.WeightMeasurement.NotFound", "The weight measurement was not found.", ErrorType.NotFound);

    public static readonly Error DailyStepsNotFound =
        new("Health.DailySteps.NotFound", "The daily steps record was not found.", ErrorType.NotFound);
}
