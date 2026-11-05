using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Domain.Goals.Abstractions;
using PersonalHub.Modules.Goals.Application.Contracts;
using PersonalHub.Modules.Goals.Application.Internal;
using PersonalHub.Modules.Goals.Application.Mapping;

namespace PersonalHub.Modules.Goals.Application.Commands.UpdateGoal;

public sealed class UpdateGoalCommandHandler
{
    private readonly IGoalAggregateRepository _goalRepository;
    private readonly IUnitOfWork _unitOfWork;
    private readonly GoalProgressSourceReader _progressSources;
    private readonly TimeProvider _timeProvider;

    internal UpdateGoalCommandHandler(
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

    public async Task<GoalDto> HandleAsync(UpdateGoalCommand command, CancellationToken cancellationToken = default)
    {
        var goal = await _goalRepository.GetTrackedByIdAsync(command.GoalId, command.UserId, cancellationToken)
            ?? throw new UseCaseException(GoalsErrors.GoalNotFound);

        goal.Update(command.Request.Title, GoalCanonicalValues.PeriodType(command.Request.PeriodType), command.Request.TargetMinutes);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        var sources = await _progressSources.ReadAsync(command.UserId, cancellationToken);
        return GoalProgressProjection.ToDto(goal, sources, _timeProvider);
    }
}
