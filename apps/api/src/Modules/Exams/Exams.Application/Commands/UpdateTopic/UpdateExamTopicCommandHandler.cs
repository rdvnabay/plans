using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Modules.Exams.Application.Abstractions;
using PersonalHub.Modules.Exams.Application.Mapping;
using PersonalHub.Modules.Exams.Contracts;
using PersonalHub.Modules.Exams.Domain;
using PersonalHub.Modules.Exams.Domain.Abstractions;

namespace PersonalHub.Modules.Exams.Application.Commands.UpdateTopic;

internal sealed class UpdateExamTopicCommandHandler(
    IExamCurriculumRepository repository,
    IExamsUnitOfWork unitOfWork) : ICommandHandler<UpdateExamTopicCommand, ExamTopicResponse>
{
    public async Task<ExamTopicResponse> HandleAsync(
        UpdateExamTopicCommand command,
        CancellationToken cancellationToken = default)
    {
        var subjectId = new ExamSubjectId(command.SubjectId);
        var topicId = new ExamTopicId(command.TopicId);

        var subject = await repository.GetTrackedAsync(
            subjectId,
            command.UserId,
            cancellationToken)
            ?? throw new UseCaseException(ExamsErrors.SubjectNotFound);

        var existingTopic = subject.Topics.FirstOrDefault(topic => topic.Id == topicId)
            ?? throw new UseCaseException(ExamsErrors.TopicNotFound);

        if (existingTopic.OwnerUserId != command.UserId && !command.CanManageSharedTopics)
        {
            throw new UseCaseException(CommonErrors.Forbidden);
        }

        var topic = subject.ReviseTopic(topicId, command.Name, command.Order);
        await unitOfWork.SaveChangesAsync(cancellationToken);

        return ExamMappings.ToDto(topic);
    }
}
