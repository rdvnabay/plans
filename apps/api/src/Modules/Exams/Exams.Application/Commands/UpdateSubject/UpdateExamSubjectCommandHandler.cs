using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Modules.Exams.Application.Abstractions;
using PersonalHub.Modules.Exams.Application.Mapping;
using PersonalHub.Modules.Exams.Contracts;
using PersonalHub.Modules.Exams.Domain;

namespace PersonalHub.Modules.Exams.Application.Commands.UpdateSubject;

public sealed class UpdateExamSubjectCommandHandler(IExamRepository repository, IUnitOfWork unitOfWork)
{
    public async Task<ExamSubjectDto> HandleAsync(UpdateExamSubjectCommand command, CancellationToken cancellationToken = default)
    {
        var subject = await repository.GetSubjectByIdAsync(command.SubjectId, command.UserId, cancellationToken)
            ?? throw new UseCaseException(ExamsErrors.SubjectNotFound);
        subject.Revise(command.Name, command.Icon);
        await unitOfWork.SaveChangesAsync(cancellationToken);
        return ExamMappings.ToDto(subject);
    }
}
