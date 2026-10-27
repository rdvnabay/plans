namespace PersonalHub.Modules.Health.Application.Commands.DeleteDailySteps;

public sealed record DeleteDailyStepsCommand(string UserId, Guid StepsId);
