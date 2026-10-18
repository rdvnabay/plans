using PersonalHub.Application.Abstractions;
using PersonalHub.Application.Modules.Activity.Abstractions;
using PersonalHub.Application.Modules.Goals.Abstractions;
using PersonalHub.Application.Modules.Goals.Contracts;
using PersonalHub.Application.Modules.Goals.Mapping;
using PersonalHub.Application.Modules.Sports.Abstractions;

namespace PersonalHub.Application.Modules.Goals.Commands.UpdateGoal;

public sealed class UpdateGoalCommandHandler(IGoalRepository goalRepository, IStudySessionRepository sessionRepository, ISportRepository sportRepository, TimeProvider timeProvider, IUserTimeZoneProvider timeZoneProvider)
{
    public async Task<GoalDto> HandleAsync(UpdateGoalCommand command, CancellationToken cancellationToken = default)
    {
        var goal = await goalRepository.GetByIdAsync(command.GoalId, command.UserId, cancellationToken)
            ?? throw new KeyNotFoundException($"Goal {command.GoalId} not found.");
        goal.Update(command.Request.Title, command.Request.PeriodType, command.Request.TargetMinutes);
        await goalRepository.UpdateAsync(goal, cancellationToken);

        var sessions = await sessionRepository.GetAllAsync(command.UserId, cancellationToken);
        var sportSessions = await sportRepository.GetAllSessionsAsync(command.UserId, cancellationToken);
        var timeZoneId = await timeZoneProvider.GetTimeZoneIdAsync(command.UserId, cancellationToken);
        return GoalProgressProjection.ToDto(goal, sessions.ToList(), sportSessions.ToList(), timeProvider, timeZoneId);
    }
}
