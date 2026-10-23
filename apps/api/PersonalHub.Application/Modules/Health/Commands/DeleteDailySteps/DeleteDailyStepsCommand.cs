namespace PersonalHub.Application.Modules.Health.Commands.DeleteDailySteps;

public sealed record DeleteDailyStepsCommand(string UserId, Guid StepsId);
