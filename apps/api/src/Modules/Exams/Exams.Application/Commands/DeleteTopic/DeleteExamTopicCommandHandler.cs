using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Modules.Exams.Application.Abstractions;
using PersonalHub.Modules.Exams.Domain;
using PersonalHub.Modules.Exams.Domain.Abstractions;

namespace PersonalHub.Modules.Exams.Application.Commands.DeleteTopic;

internal sealed class DeleteExamTopicCommandHandler(
    IExamCurriculumRepository repository,
    IExamsUnitOfWork unitOfWork) : ICommandHandler<DeleteExamTopicCommand>
{
    public async Task HandleAsync(
        DeleteExamTopicCommand command,
        CancellationToken cancellationToken = default)
    {
        var subjectId = new ExamSubjectId(command.SubjectId);
        var topicId = new ExamTopicId(command.TopicId);

        var subject = await repository.GetTrackedAsync(
            subjectId,
            command.UserId,
            cancellationToken)
            ?? throw new UseCaseException(ExamsErrors.SubjectNotFound);

        var topic = subject.Topics.FirstOrDefault(item => item.Id == topicId)
            ?? throw new UseCaseException(ExamsErrors.TopicNotFound);

        if (topic.OwnerUserId != command.UserId && !command.CanManageSharedTopics)
        {
            throw new UseCaseException(CommonErrors.Forbidden);
        }

        subject.RemoveTopic(topicId);
        await unitOfWork.SaveChangesAsync(cancellationToken);
    }
}
