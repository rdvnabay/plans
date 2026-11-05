using PersonalHub.Modules.Exams.Domain;

namespace PersonalHub.Modules.Exams.Domain.Abstractions;

/// <summary>MockExam aggregate write port. Results are persisted through their root.</summary>
internal interface IMockExamRepository
{
    void Add(MockExam mockExam);
}
