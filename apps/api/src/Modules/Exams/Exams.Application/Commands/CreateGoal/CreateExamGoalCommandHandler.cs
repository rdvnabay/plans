using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Modules.Exams.Application.Abstractions;
using PersonalHub.Modules.Exams.Application.Contracts;
using PersonalHub.Modules.Exams.Application.Internal;
using PersonalHub.Modules.Exams.Application.Mapping;
using PersonalHub.Modules.Exams.Domain;
using PersonalHub.Modules.Exams.Domain.Abstractions;

namespace PersonalHub.Modules.Exams.Application.Commands.CreateGoal;

internal sealed class CreateExamGoalCommandHandler(
    IExamGoalRepository goalRepository,
    IExamsUnitOfWork unitOfWork,
    ExamGoalScopeResolver scopeResolver,
    ExamGoalProgressLoader progressLoader,
    TimeProvider timeProvider) : ICommandHandler<CreateExamGoalCommand, ExamGoalDto>
{
    public async Task<ExamGoalDto> HandleAsync(
        CreateExamGoalCommand command,
        CancellationToken cancellationToken = default)
    {
        var examType = ExamMappings.ToDomain(command.ExamType);
        var period = ExamMappings.ToDomain(command.Period);
        var metric = ExamMappings.ToDomain(command.Metric);
        var scope = ExamMappings.ToDomain(command.Scope);

        var (subjectId, topicId, curriculum) = await scopeResolver.ResolveAsync(
            command.UserId,
            examType,
            scope,
            command.SubjectId,
            command.TopicId,
            cancellationToken);

        if (await goalRepository.ExistsAsync(
            command.UserId,
            examType,
            period,
            metric,
            scope,
            subjectId,
            topicId,
            cancellationToken: cancellationToken))
        {
            throw new UseCaseException(ExamsErrors.GoalAlreadyExists);
        }

        var goal = ExamGoal.Create(
            ExamGoalId.New(),
            command.UserId,
            examType,
            period,
            metric,
            scope,
            subjectId,
            topicId,
            command.TargetValue,
            timeProvider.GetUtcNow().UtcDateTime);

        goalRepository.Add(goal);
        await unitOfWork.SaveChangesAsync(cancellationToken);

        var context = await progressLoader.LoadAsync(command.UserId, examType, [goal], cancellationToken, curriculum);
        return ExamGoalProgressProjection.ToDto(goal, context);
    }
}
