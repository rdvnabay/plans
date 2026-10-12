using PersonalHub.Application.Modules.Exams;
using PersonalHub.Domain.Entities;

namespace PersonalHub.Application.Modules.Exams.Commands.UpdateTopic;

public sealed class UpdateExamTopicCommandHandler(IExamRepository repository)
{
    public async Task<ExamTopic> HandleAsync(UpdateExamTopicCommand command, CancellationToken cancellationToken = default)
    {
        var subject = await repository.GetSubjectByIdAsync(command.SubjectId, cancellationToken)
            ?? throw new KeyNotFoundException($"Subject not found: {command.SubjectId}");
        var topic = subject.ReviseTopic(command.TopicId, command.Name, command.Order);
        await repository.UpdateSubjectAsync(subject, cancellationToken);
        return topic;
    }
}
