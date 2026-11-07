using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Modules.Exams.Application.Abstractions;
using PersonalHub.Modules.Exams.Application.Mapping;
using PersonalHub.Modules.Exams.Contracts;
using PersonalHub.Modules.Exams.Domain;
using PersonalHub.Modules.Exams.Domain.Abstractions;

namespace PersonalHub.Modules.Exams.Application.Commands.UpdateSubject;

internal sealed class UpdateExamSubjectCommandHandler(
    IExamCurriculumRepository repository,
    IExamsUnitOfWork unitOfWork) : ICommandHandler<UpdateExamSubjectCommand, ExamSubjectDto>
{
    public async Task<ExamSubjectDto> HandleAsync(
        UpdateExamSubjectCommand command,
        CancellationToken cancellationToken = default)
    {
        var subject = await repository.GetTrackedAsync(
            new ExamSubjectId(command.SubjectId),
            command.UserId,
            cancellationToken)
            ?? throw new UseCaseException(ExamsErrors.SubjectNotFound);

        subject.Revise(command.Name, command.Icon);
        await unitOfWork.SaveChangesAsync(cancellationToken);

        return ExamMappings.ToDto(subject);
    }
}
