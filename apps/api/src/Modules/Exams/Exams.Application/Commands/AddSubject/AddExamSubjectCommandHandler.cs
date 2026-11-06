using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Exams.Application.Abstractions;
using PersonalHub.Modules.Exams.Application.Mapping;
using PersonalHub.Modules.Exams.Contracts;
using PersonalHub.Modules.Exams.Domain;
using PersonalHub.Modules.Exams.Domain.Abstractions;

namespace PersonalHub.Modules.Exams.Application.Commands.AddSubject;

internal sealed class AddExamSubjectCommandHandler(
    IExamCurriculumRepository repository,
    IExamsUnitOfWork unitOfWork) : ICommandHandler<AddExamSubjectCommand, ExamSubjectDto>
{
    public async Task<ExamSubjectDto> HandleAsync(
        AddExamSubjectCommand command,
        CancellationToken cancellationToken = default)
    {
        var examType = ExamMappings.ToDomain(command.ExamType);
        var subjectId = $"{command.ExamType.ToString().ToLowerInvariant()}_{Guid.CreateVersion7():N}"
            [..(command.ExamType.ToString().Length + 7)];

        var subject = ExamSubject.Create(
            subjectId,
            examType,
            command.Name,
            command.Icon ?? "book");

        repository.Add(subject);
        await unitOfWork.SaveChangesAsync(cancellationToken);

        return ExamMappings.ToDto(subject);
    }
}
