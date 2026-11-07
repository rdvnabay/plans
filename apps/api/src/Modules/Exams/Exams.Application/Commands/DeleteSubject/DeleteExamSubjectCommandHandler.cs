using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Modules.Exams.Application.Abstractions;
using PersonalHub.Modules.Exams.Domain;
using PersonalHub.Modules.Exams.Domain.Abstractions;

namespace PersonalHub.Modules.Exams.Application.Commands.DeleteSubject;

internal sealed class DeleteExamSubjectCommandHandler(
    IExamCurriculumRepository repository,
    IExamsUnitOfWork unitOfWork) : ICommandHandler<DeleteExamSubjectCommand>
{
    public async Task HandleAsync(
        DeleteExamSubjectCommand command,
        CancellationToken cancellationToken = default)
    {
        var subject = await repository.GetTrackedAsync(
            new ExamSubjectId(command.SubjectId),
            userId: null,
            cancellationToken)
            ?? throw new UseCaseException(ExamsErrors.SubjectNotFound);

        repository.Remove(subject);
        await unitOfWork.SaveChangesAsync(cancellationToken);
    }
}
