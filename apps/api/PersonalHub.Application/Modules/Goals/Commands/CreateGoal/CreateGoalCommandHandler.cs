using PersonalHub.Application.Abstractions;
using PersonalHub.Application.Modules.Goals.Abstractions;
using PersonalHub.Application.Modules.Goals.Contracts;
using PersonalHub.Application.Modules.Goals.Internal;
using PersonalHub.Application.Modules.Goals.Mapping;
using PersonalHub.Domain.Goals;

namespace PersonalHub.Application.Modules.Goals.Commands.CreateGoal;

public sealed class CreateGoalCommandHandler(IGoalRepository goalRepository, IUnitOfWork unitOfWork, GoalProgressSourceReader progressSources, TimeProvider timeProvider)
{
    public async Task<GoalDto> HandleAsync(CreateGoalCommand command, CancellationToken cancellationToken = default)
    {
        // The validator rejects unknown module keys, so a miss here is a programming error.
        var module = GoalCanonicalValues.Module(command.Request.ModuleKey)
            ?? throw new InvalidOperationException("A validated goal request has an unknown module key.");
        var goal = Goal.Create(
            command.UserId,
            module.Key,
            module.Name,
            command.Request.Title,
            GoalCanonicalValues.PeriodType(command.Request.PeriodType),
            command.Request.TargetMinutes);

        goalRepository.Add(goal);
        await unitOfWork.SaveChangesAsync(cancellationToken);
        var sources = await progressSources.ReadAsync(command.UserId, cancellationToken);
        return GoalProgressProjection.ToDto(goal, sources, timeProvider);
    }
}
