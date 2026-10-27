namespace PersonalHub.Modules.Health.Application.Contracts;

public sealed record DailyStepCountDto(Guid Id, string UserId, DateOnly Date, int Steps);
