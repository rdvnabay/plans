namespace PersonalHub.Application.Modules.Health.Contracts;

public sealed record DailyStepCountDto(Guid Id, string UserId, DateOnly Date, int Steps);
