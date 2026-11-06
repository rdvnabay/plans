using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Domain.Abstractions;
using PersonalHub.Domain.Goals;
using PersonalHub.Modules.Goals.Application.Abstractions;
using PersonalHub.Modules.Goals.Application.Contracts;
using PersonalHub.Modules.Goals.Application.Internal;
using PersonalHub.Modules.Goals.Application.Mapping;

namespace PersonalHub.Modules.Goals.Application.Commands.CreateGoal;

internal sealed class CreateGoalCommandHandler(
    IGoalAggregateRepository goalRepository,
    IGoalsUnitOfWork unitOfWork,
    GoalProgressSourceReader progressSources,
    TimeProvider timeProvider) : ICommandHandler<CreateGoalCommand, GoalDto>
{
    public async Task<GoalDto> HandleAsync(
        CreateGoalCommand command,
        CancellationToken cancellationToken = default)
    {
        var module = GoalCanonicalValues.Module(command.ModuleKey)
            ?? throw new InvalidOperationException("A validated goal request has an unknown module key.");

        var now = timeProvider.GetUtcNow().UtcDateTime;
        var goal = Goal.Create(
            Guid.CreateVersion7(),
            command.UserId,
            module.Key,
            module.Name,
            command.Title,
            GoalCanonicalValues.PeriodType(command.PeriodType),
            command.TargetMinutes,
            now);

        goalRepository.Add(goal);
        await unitOfWork.SaveChangesAsync(cancellationToken);

        var sources = await progressSources.ReadAsync(command.UserId, cancellationToken);
        return GoalProgressProjection.ToDto(goal, sources, timeProvider);
    }
}
