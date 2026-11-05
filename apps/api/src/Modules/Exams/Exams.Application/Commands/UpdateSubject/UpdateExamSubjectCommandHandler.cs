using FluentValidation;
using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Modules.Exams.Application.Mapping;
using PersonalHub.Modules.Exams.Contracts;
using PersonalHub.Modules.Exams.Domain.Abstractions;

namespace PersonalHub.Modules.Exams.Application.Commands.UpdateSubject;

public sealed class UpdateExamSubjectCommandHandler
{
    private readonly IExamCurriculumRepository _repository;
    private readonly IUnitOfWork _unitOfWork;
    private readonly IValidator<UpdateExamSubjectCommand> _validator;

    internal UpdateExamSubjectCommandHandler(
        IExamCurriculumRepository repository,
        IUnitOfWork unitOfWork,
        IValidator<UpdateExamSubjectCommand> validator)
    {
        _repository = repository;
        _unitOfWork = unitOfWork;
        _validator = validator;
    }

    public async Task<ExamSubjectDto> HandleAsync(
        UpdateExamSubjectCommand command,
        CancellationToken cancellationToken = default)
    {
        await _validator.ValidateAndThrowAsync(command, cancellationToken).ConfigureAwait(false);

        var subject = await _repository.GetTrackedAsync(
            command.SubjectId,
            command.UserId,
            cancellationToken)
            ?? throw new UseCaseException(ExamsErrors.SubjectNotFound);

        subject.Revise(command.Name, command.Icon);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return ExamMappings.ToDto(subject);
    }
}
