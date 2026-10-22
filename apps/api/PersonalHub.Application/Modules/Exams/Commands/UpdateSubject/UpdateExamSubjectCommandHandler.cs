using PersonalHub.Application.Abstractions;
using PersonalHub.Application.Modules.Exams.Abstractions;
using PersonalHub.Domain.Exams;

namespace PersonalHub.Application.Modules.Exams.Commands.UpdateSubject;

public sealed class UpdateExamSubjectCommandHandler(IExamRepository repository, IUnitOfWork unitOfWork)
{
    public async Task<ExamSubject> HandleAsync(UpdateExamSubjectCommand command, CancellationToken cancellationToken = default)
    {
        var subject = await repository.GetSubjectByIdAsync(command.SubjectId, command.UserId, cancellationToken)
            ?? throw new KeyNotFoundException($"Subject not found: {command.SubjectId}");
        subject.Revise(command.Name, command.Icon);
        await unitOfWork.SaveChangesAsync(cancellationToken);
        return subject;
    }
}
