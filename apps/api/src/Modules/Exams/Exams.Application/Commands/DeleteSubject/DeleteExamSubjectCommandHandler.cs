using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Exams.Application.Abstractions;

namespace PersonalHub.Modules.Exams.Application.Commands.DeleteSubject;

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
