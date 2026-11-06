using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Modules.Exams.Domain.Abstractions;

namespace PersonalHub.Modules.Exams.Application.Commands.DeleteSubject;

internal sealed class DeleteExamSubjectCommandHandler(
    IExamCurriculumRepository repository,
    IUnitOfWork unitOfWork) : ICommandHandler<DeleteExamSubjectCommand>
{
    public async Task HandleAsync(
        DeleteExamSubjectCommand command,
        CancellationToken cancellationToken = default)
    {
        var subject = await repository.GetTrackedAsync(
            command.SubjectId,
            userId: null,
            cancellationToken)
            ?? throw new UseCaseException(ExamsErrors.SubjectNotFound);

        repository.Remove(subject);
        await unitOfWork.SaveChangesAsync(cancellationToken);
    }
}
