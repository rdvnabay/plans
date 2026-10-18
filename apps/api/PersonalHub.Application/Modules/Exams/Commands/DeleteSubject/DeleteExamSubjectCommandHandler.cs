using PersonalHub.Application.Modules.Exams.Abstractions;

namespace PersonalHub.Application.Modules.Exams.Commands.DeleteSubject;

public sealed class DeleteExamSubjectCommandHandler(IExamRepository repository)
{
    public Task HandleAsync(DeleteExamSubjectCommand command, CancellationToken cancellationToken = default) =>
        repository.DeleteSubjectAsync(command.SubjectId, cancellationToken);
}
