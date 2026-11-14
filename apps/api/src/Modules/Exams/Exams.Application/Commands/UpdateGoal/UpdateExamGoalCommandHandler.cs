using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Modules.Exams.Application.Abstractions;
using PersonalHub.Modules.Exams.Application.Contracts;
using PersonalHub.Modules.Exams.Application.Internal;
using PersonalHub.Modules.Exams.Application.Mapping;
using PersonalHub.Modules.Exams.Domain;
using PersonalHub.Modules.Exams.Domain.Abstractions;

namespace PersonalHub.Modules.Exams.Application.Commands.UpdateGoal;

internal sealed class UpdateExamGoalCommandHandler(
    IExamGoalRepository goalRepository,
    IExamsUnitOfWork unitOfWork,
    ExamGoalScopeResolver scopeResolver,
    ExamGoalProgressLoader progressLoader,
    TimeProvider timeProvider) : ICommandHandler<UpdateExamGoalCommand, ExamGoalDto>
{
    public async Task<ExamGoalDto> HandleAsync(
        UpdateExamGoalCommand command,
        CancellationToken cancellationToken = default)
    {
        var goal = await goalRepository.GetTrackedAsync(command.UserId, new ExamGoalId(command.GoalId), cancellationToken)
            ?? throw new UseCaseException(ExamsErrors.GoalNotFound);

        var period = ExamMappings.ToDomain(command.Period);
        var metric = ExamMappings.ToDomain(command.Metric);
        var scope = ExamMappings.ToDomain(command.Scope);

        var (subjectId, topicId, curriculum) = await scopeResolver.ResolveAsync(
            command.UserId,
            goal.ExamType,
            scope,
            command.SubjectId,
            command.TopicId,
            cancellationToken);

        if (await goalRepository.ExistsAsync(
            command.UserId,
            goal.ExamType,
            period,
            metric,
            scope,
            subjectId,
            topicId,
            excludeId: goal.Id,
            cancellationToken: cancellationToken))
        {
            throw new UseCaseException(ExamsErrors.GoalAlreadyExists);
        }

        goal.Update(
            period,
            metric,
            scope,
            subjectId,
            topicId,
            command.TargetValue,
            timeProvider.GetUtcNow().UtcDateTime);

        await unitOfWork.SaveChangesAsync(cancellationToken);

        var context = await progressLoader.LoadAsync(command.UserId, goal.ExamType, [goal], cancellationToken, curriculum);
        return ExamGoalProgressProjection.ToDto(goal, context);
    }
}
