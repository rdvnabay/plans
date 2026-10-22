using PersonalHub.Application.Abstractions;
using PersonalHub.Application.Exceptions;
using PersonalHub.Application.Modules.Exams.Abstractions;

namespace PersonalHub.Application.Modules.Exams.Commands.DeleteTopic;

public sealed class DeleteExamTopicCommandHandler(IExamRepository repository, IUnitOfWork unitOfWork)
{
    public async Task HandleAsync(DeleteExamTopicCommand command, CancellationToken cancellationToken = default)
    {
        var subject = await repository.GetSubjectByIdAsync(command.SubjectId, command.UserId, cancellationToken)
            ?? throw new KeyNotFoundException($"Subject not found: {command.SubjectId}");
        var topic = subject.Topics.FirstOrDefault(item => item.Id == command.TopicId)
            ?? throw new KeyNotFoundException($"Topic not found: {command.TopicId}");
        if (topic.OwnerUserId != command.UserId && !command.CanManageSharedTopics)
            throw new ForbiddenAccessException("Yalnızca kendi eklediğiniz konuları silebilirsiniz.");
        subject.RemoveTopic(command.TopicId);
        await unitOfWork.SaveChangesAsync(cancellationToken);
    }
}
