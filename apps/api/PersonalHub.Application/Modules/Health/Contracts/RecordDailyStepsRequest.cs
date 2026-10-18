namespace PersonalHub.Application.Modules.Health.Contracts;

public sealed record RecordDailyStepsRequest(DateOnly Date, int Steps);
