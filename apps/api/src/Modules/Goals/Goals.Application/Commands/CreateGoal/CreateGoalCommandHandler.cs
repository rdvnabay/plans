using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Domain.Goals;
using PersonalHub.Modules.Goals.Application.Abstractions;
using PersonalHub.Modules.Goals.Application.Contracts;
using PersonalHub.Modules.Goals.Application.Internal;
using PersonalHub.Modules.Goals.Application.Mapping;

namespace PersonalHub.Modules.Goals.Application.Commands.CreateGoal;

public sealed class CreateGoalCommandHandler(
    IGoalRepository goalRepository,
    IUnitOfWork unitOfWork,
    GoalProgressSourceReader progressSources,
    TimeProvider timeProvider)
{
    public async Task<GoalDto> HandleAsync(
        CreateGoalCommand command,
        CancellationToken cancellationToken = default)
    {
        // The validator rejects unknown module keys, so a miss here is a programming error.
        var module = GoalCanonicalValues.Module(command.Request.ModuleKey)
            ?? throw new InvalidOperationException("A validated goal request has an unknown module key.");

        var now = timeProvider.GetUtcNow().UtcDateTime;
        var goal = Goal.Create(
            Guid.CreateVersion7(),
            command.UserId,
            module.Key,
            module.Name,
            command.Request.Title,
            GoalCanonicalValues.PeriodType(command.Request.PeriodType),
            command.Request.TargetMinutes,
            now);

        goalRepository.Add(goal);
        await unitOfWork.SaveChangesAsync(cancellationToken);

        var sources = await progressSources.ReadAsync(command.UserId, cancellationToken);
        return GoalProgressProjection.ToDto(goal, sources, timeProvider);
    }
}
