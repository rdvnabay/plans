using PersonalHub.Application.Abstractions;
using PersonalHub.Application.Modules.Activity.Abstractions;
using PersonalHub.Application.Modules.Goals.Abstractions;
using PersonalHub.Application.Modules.Goals.Contracts;
using PersonalHub.Application.Modules.Goals.Mapping;
using PersonalHub.Application.Modules.Sports.Abstractions;
using PersonalHub.Domain.Goals;

namespace PersonalHub.Application.Modules.Goals.Commands.CreateGoal;

public sealed class CreateGoalCommandHandler(IGoalRepository goalRepository, IStudySessionRepository sessionRepository, ISportRepository sportRepository, TimeProvider timeProvider, IUserTimeZoneProvider timeZoneProvider)
{
    private static readonly IReadOnlyDictionary<string, string> ModuleNames = new Dictionary<string, string>
    {
        ["exam"] = "Sınav Hazırlık",
        ["library"] = "Kitap Rafı",
        ["sports"] = "Spor Takibi",
        ["islam"] = "İslami Gelişim",
        ["language"] = "Dil Öğrenme",
        ["tech"] = "Yazılım & YZ"
    };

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
