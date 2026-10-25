using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Exams.Application.Abstractions;
using PersonalHub.Modules.Exams.Application.Mapping;
using PersonalHub.Modules.Exams.Contracts;
using PersonalHub.Modules.Exams.Domain;

namespace PersonalHub.Modules.Exams.Application.Commands.AddSubject;

public sealed class AddExamSubjectCommandHandler(IExamRepository repository, IUnitOfWork unitOfWork)
{
    public async Task<ExamSubjectDto> HandleAsync(AddExamSubjectCommand command, CancellationToken cancellationToken = default)
    {
        var subject = ExamSubject.Create(
            $"{command.ExamType.ToString().ToLowerInvariant()}_{Guid.NewGuid():N}"[..(command.ExamType.ToString().Length + 7)],
            ExamMappings.ToDomain(command.ExamType),
            command.Name,
            command.Icon ?? "book");
        repository.AddSubject(subject);
        await unitOfWork.SaveChangesAsync(cancellationToken);
        return ExamMappings.ToDto(subject);
    }
}
