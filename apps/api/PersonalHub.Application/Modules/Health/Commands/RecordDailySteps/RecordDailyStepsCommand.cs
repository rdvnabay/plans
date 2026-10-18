using PersonalHub.Application.Modules.Health.Contracts;

namespace PersonalHub.Application.Modules.Health.Commands.RecordDailySteps;

public sealed record RecordDailyStepsCommand(string UserId, RecordDailyStepsRequest Request);
