using PersonalHub.Application.Abstractions;
using PersonalHub.Application.Modules.Exams.Abstractions;
using PersonalHub.Domain.Exams;

namespace PersonalHub.Application.Modules.Exams.Commands.AddTopic;

public sealed class AddExamTopicCommandHandler(IExamRepository repository, IUnitOfWork unitOfWork)
{
    public async Task<(ExamType ExamType, ExamTopic Topic)> HandleAsync(AddExamTopicCommand command, CancellationToken cancellationToken = default)
    {
        var subject = await repository.GetSubjectByIdAsync(command.SubjectId, command.UserId, cancellationToken)
            ?? throw new KeyNotFoundException($"Subject not found: {command.SubjectId}");
        var topic = subject.AddTopic($"usr_{Guid.NewGuid():N}"[..16], command.Name, command.Order, command.UserId);
        await unitOfWork.SaveChangesAsync(cancellationToken);
        return (subject.ExamType, topic);
    }
}
