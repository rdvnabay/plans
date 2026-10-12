using PersonalHub.Application.Modules.Exams;
using PersonalHub.Domain.Entities;

namespace PersonalHub.Application.Modules.Exams.Commands.AddTopic;

public sealed class AddExamTopicCommandHandler(IExamRepository repository)
{
    public async Task<ExamTopic> HandleAsync(AddExamTopicCommand command, CancellationToken cancellationToken = default)
    {
        var subject = await repository.GetSubjectByIdAsync(command.SubjectId, cancellationToken)
            ?? throw new KeyNotFoundException($"Subject not found: {command.SubjectId}");
        var topic = subject.AddTopic($"top_{Guid.NewGuid():N}"[..12], command.Name, command.Order);
        await repository.UpdateSubjectAsync(subject, cancellationToken);
        return topic;
    }
}
