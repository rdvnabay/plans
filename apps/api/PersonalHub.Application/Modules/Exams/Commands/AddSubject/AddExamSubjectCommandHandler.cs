using PersonalHub.Application.Abstractions;
using PersonalHub.Application.Modules.Exams.Abstractions;
using PersonalHub.Domain.Exams;

namespace PersonalHub.Application.Modules.Exams.Commands.AddSubject;

public sealed class AddExamSubjectCommandHandler(IExamRepository repository, IUnitOfWork unitOfWork)
{
    public async Task<ExamSubject> HandleAsync(AddExamSubjectCommand command, CancellationToken cancellationToken = default)
    {
        var subject = ExamSubject.Create(
            $"{command.ExamType.ToString().ToLowerInvariant()}_{Guid.NewGuid():N}"[..(command.ExamType.ToString().Length + 7)],
            command.ExamType,
            command.Name,
            command.Icon ?? "book");
        repository.AddSubject(subject);
        await unitOfWork.SaveChangesAsync(cancellationToken);
        return subject;
    }
}
