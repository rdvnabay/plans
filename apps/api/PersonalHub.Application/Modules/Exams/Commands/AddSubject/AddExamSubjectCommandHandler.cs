using PersonalHub.Application.Modules.Exams;
using PersonalHub.Domain.Entities;

namespace PersonalHub.Application.Modules.Exams.Commands.AddSubject;

public sealed class AddExamSubjectCommandHandler(IExamRepository repository)
{
    public async Task<ExamSubject> HandleAsync(AddExamSubjectCommand command, CancellationToken cancellationToken = default)
    {
        var subject = ExamSubject.Create(
            $"{command.ExamType.ToString().ToLowerInvariant()}_{Guid.NewGuid():N}"[..(command.ExamType.ToString().Length + 7)],
            command.ExamType,
            command.Name,
            command.Icon ?? "book");
        await repository.AddSubjectAsync(subject, cancellationToken);
        return subject;
    }
}
