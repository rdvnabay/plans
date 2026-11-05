using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Domain.Goals;
using PersonalHub.Domain.Goals.Abstractions;
using PersonalHub.Modules.Goals.Application.Contracts;
using PersonalHub.Modules.Goals.Application.Internal;
using PersonalHub.Modules.Goals.Application.Mapping;

namespace PersonalHub.Modules.Goals.Application.Commands.CreateGoal;

public sealed class CreateGoalCommandHandler
{
    private readonly IGoalAggregateRepository _goalRepository;
    private readonly IUnitOfWork _unitOfWork;
    private readonly GoalProgressSourceReader _progressSources;
    private readonly TimeProvider _timeProvider;

    internal CreateGoalCommandHandler(
        IGoalAggregateRepository goalRepository,
        IUnitOfWork unitOfWork,
        GoalProgressSourceReader progressSources,
        TimeProvider timeProvider)
    {
        _goalRepository = goalRepository;
        _unitOfWork = unitOfWork;
        _progressSources = progressSources;
        _timeProvider = timeProvider;
    }

    public async Task<GoalDto> HandleAsync(
        CreateGoalCommand command,
        CancellationToken cancellationToken = default)
    {
        var module = GoalCanonicalValues.Module(command.Request.ModuleKey)
            ?? throw new InvalidOperationException("A validated goal request has an unknown module key.");

        var now = _timeProvider.GetUtcNow().UtcDateTime;
        var goal = Goal.Create(
            Guid.CreateVersion7(),
            command.UserId,
            module.Key,
            module.Name,
            command.Request.Title,
            GoalCanonicalValues.PeriodType(command.Request.PeriodType),
            command.Request.TargetMinutes,
            now);

        _goalRepository.Add(goal);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        var sources = await _progressSources.ReadAsync(command.UserId, cancellationToken);
        return GoalProgressProjection.ToDto(goal, sources, _timeProvider);
    }
}
