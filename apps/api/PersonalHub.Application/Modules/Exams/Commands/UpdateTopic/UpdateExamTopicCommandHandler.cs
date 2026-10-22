using PersonalHub.Application.Abstractions;
using PersonalHub.Application.Exceptions;
using PersonalHub.Application.Modules.Exams.Abstractions;
using PersonalHub.Domain.Exams;

namespace PersonalHub.Application.Modules.Exams.Commands.UpdateTopic;

public sealed class UpdateExamTopicCommandHandler(IExamRepository repository, IUnitOfWork unitOfWork)
{
    public async Task<ExamTopic> HandleAsync(UpdateExamTopicCommand command, CancellationToken cancellationToken = default)
    {
        var subject = await repository.GetSubjectByIdAsync(command.SubjectId, command.UserId, cancellationToken)
            ?? throw new KeyNotFoundException($"Subject not found: {command.SubjectId}");
        var existingTopic = subject.Topics.FirstOrDefault(item => item.Id == command.TopicId)
            ?? throw new KeyNotFoundException($"Topic not found: {command.TopicId}");
        if (existingTopic.OwnerUserId != command.UserId && !command.CanManageSharedTopics)
            throw new ForbiddenAccessException("Yalnızca kendi eklediğiniz konuları düzenleyebilirsiniz.");
        var topic = subject.ReviseTopic(command.TopicId, command.Name, command.Order);
        await unitOfWork.SaveChangesAsync(cancellationToken);
        return topic;
    }
}
