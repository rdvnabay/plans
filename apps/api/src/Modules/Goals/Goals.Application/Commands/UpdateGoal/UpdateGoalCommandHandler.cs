using FluentValidation;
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
    private readonly IValidator<UpdateGoalCommand> _validator;

    internal UpdateGoalCommandHandler(
        IGoalAggregateRepository goalRepository,
        IUnitOfWork unitOfWork,
        GoalProgressSourceReader progressSources,
        TimeProvider timeProvider,
        IValidator<UpdateGoalCommand> validator)
    {
        _goalRepository = goalRepository;
        _unitOfWork = unitOfWork;
        _progressSources = progressSources;
        _timeProvider = timeProvider;
        _validator = validator;
    }

    public async Task<GoalDto> HandleAsync(UpdateGoalCommand command, CancellationToken cancellationToken = default)
    {
        await _validator.ValidateAndThrowAsync(command, cancellationToken).ConfigureAwait(false);

        var goal = await _goalRepository.GetTrackedByIdAsync(command.GoalId, command.UserId, cancellationToken)
            ?? throw new UseCaseException(GoalsErrors.GoalNotFound);

        goal.Update(command.Title, GoalCanonicalValues.PeriodType(command.PeriodType), command.TargetMinutes);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        var sources = await _progressSources.ReadAsync(command.UserId, cancellationToken);
        return GoalProgressProjection.ToDto(goal, sources, _timeProvider);
    }
}
