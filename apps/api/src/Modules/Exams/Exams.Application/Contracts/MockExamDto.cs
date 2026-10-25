using PersonalHub.Modules.Exams.Contracts;

namespace PersonalHub.Modules.Exams.Application.Contracts;

public sealed record MockExamDto(Guid Id, ExamType ExamType, MockExamScope Scope, string Title, DateTime TakenAt,
    int DurationMinutes, int TotalQuestions, int CorrectCount, int IncorrectCount, int EmptyCount, double TotalNet,
    string? Notes, string? StudyNotes, string? ReviewTopics, List<MockExamResultDto> Results);
