using PersonalHub.Modules.Exams.Domain;

namespace PersonalHub.Modules.Exams.Domain.Abstractions;

/// <summary>ExamSubject aggregate write port. Changes are committed through IUnitOfWork.</summary>
internal interface IExamCurriculumRepository
{
    Task<ExamSubject?> GetTrackedAsync(
        ExamSubjectId subjectId,
        string? userId,
        CancellationToken cancellationToken = default);

    void Add(ExamSubject subject);

    void Remove(ExamSubject subject);
}
