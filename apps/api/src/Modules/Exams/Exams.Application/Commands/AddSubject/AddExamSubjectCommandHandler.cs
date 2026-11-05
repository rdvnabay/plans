using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Exams.Application.Mapping;
using PersonalHub.Modules.Exams.Contracts;
using PersonalHub.Modules.Exams.Domain;
using PersonalHub.Modules.Exams.Domain.Abstractions;

namespace PersonalHub.Modules.Exams.Application.Commands.AddSubject;

public sealed class AddExamSubjectCommandHandler
{
    private readonly IExamCurriculumRepository _repository;
    private readonly IUnitOfWork _unitOfWork;

    internal AddExamSubjectCommandHandler(
        IExamCurriculumRepository repository,
        IUnitOfWork unitOfWork)
    {
        _repository = repository;
        _unitOfWork = unitOfWork;
    }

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

        _repository.Add(subject);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return ExamMappings.ToDto(subject);
    }
}
