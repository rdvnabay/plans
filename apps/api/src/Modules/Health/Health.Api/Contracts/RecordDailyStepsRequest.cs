namespace PersonalHub.Modules.Health.Api.Contracts;

public sealed record RecordDailyStepsRequest(DateOnly Date, int Steps);
