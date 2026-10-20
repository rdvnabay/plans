using PersonalHub.Application.Abstractions;
using PersonalHub.Application.Modules.Activity.Abstractions;
using PersonalHub.Application.Modules.Goals.Abstractions;
using PersonalHub.Application.Modules.Goals.Contracts;
using PersonalHub.Application.Modules.Goals.Mapping;
using PersonalHub.Application.Modules.Sports.Abstractions;
using PersonalHub.Domain.Goals;
using PersonalHub.Domain.SharedKernel;

namespace PersonalHub.Application.Modules.Goals.Commands.CreateGoal;

public sealed class CreateGoalCommandHandler(IGoalRepository goalRepository, IStudySessionRepository sessionRepository, ISportRepository sportRepository, TimeProvider timeProvider, IUserTimeZoneProvider timeZoneProvider)
{
    // Case-sensitive lookup kept as is; the validator accepts any casing (#156).
    private static readonly IReadOnlyDictionary<string, string> ModuleNames =
        SessionModules.All.ToDictionary(module => module.Key, module => module.Name, StringComparer.Ordinal);

    public async Task<GoalDto> HandleAsync(CreateGoalCommand command, CancellationToken cancellationToken = default)
    {
        var moduleName = ModuleNames.GetValueOrDefault(command.Request.ModuleKey, command.Request.ModuleKey);
        var goal = Goal.Create(
            command.UserId,
            command.Request.ModuleKey,
            moduleName,
            command.Request.Title,
            command.Request.PeriodType,
            command.Request.TargetMinutes);

        await goalRepository.AddAsync(goal, cancellationToken);
        var sessions = await sessionRepository.GetAllAsync(command.UserId, cancellationToken);
        var sportSessions = await sportRepository.GetAllSessionsAsync(command.UserId, cancellationToken);
        var timeZoneId = await timeZoneProvider.GetTimeZoneIdAsync(command.UserId, cancellationToken);
        return GoalProgressProjection.ToDto(goal, sessions.ToList(), sportSessions.ToList(), timeProvider, timeZoneId);
    }
}
