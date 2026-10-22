using PersonalHub.Application.Abstractions;
using PersonalHub.Application.Modules.Exams.Abstractions;

namespace PersonalHub.Application.Modules.Exams.Commands.DeleteSubject;

public sealed class DeleteExamSubjectCommandHandler(IExamRepository repository, IUnitOfWork unitOfWork)
{
    public async Task HandleAsync(DeleteExamSubjectCommand command, CancellationToken cancellationToken = default)
    {
        var subject = await repository.GetSubjectByIdAsync(command.SubjectId, userId: null, cancellationToken)
            ?? throw new KeyNotFoundException($"Subject not found: {command.SubjectId}");
        repository.RemoveSubject(subject);
        await unitOfWork.SaveChangesAsync(cancellationToken);
    }
}
