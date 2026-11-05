using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Modules.Exams.Domain.Abstractions;

namespace PersonalHub.Modules.Exams.Application.Commands.DeleteSubject;

public sealed class DeleteExamSubjectCommandHandler
{
    private readonly IExamCurriculumRepository _repository;
    private readonly IUnitOfWork _unitOfWork;

    internal DeleteExamSubjectCommandHandler(
        IExamCurriculumRepository repository,
        IUnitOfWork unitOfWork)
    {
        _repository = repository;
        _unitOfWork = unitOfWork;
    }

    public async Task HandleAsync(
        DeleteExamSubjectCommand command,
        CancellationToken cancellationToken = default)
    {
        var subject = await _repository.GetTrackedAsync(
            command.SubjectId,
            userId: null,
            cancellationToken)
            ?? throw new UseCaseException(ExamsErrors.SubjectNotFound);

        _repository.Remove(subject);
        await _unitOfWork.SaveChangesAsync(cancellationToken);
    }
}
