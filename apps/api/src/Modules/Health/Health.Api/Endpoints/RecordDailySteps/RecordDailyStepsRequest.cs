namespace PersonalHub.Modules.Health.Api.Endpoints.RecordDailySteps;

public sealed record RecordDailyStepsRequest(DateOnly Date, int Steps);
