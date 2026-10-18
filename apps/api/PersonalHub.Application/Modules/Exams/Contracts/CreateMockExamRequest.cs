using PersonalHub.Domain.Exams;

namespace PersonalHub.Application.Modules.Exams.Contracts;

public sealed record CreateMockExamRequest(ExamType ExamType, MockExamScope Scope, string Title, DateTime TakenAt,
    int DurationMinutes, string? Notes, string? StudyNotes, string? ReviewTopics, List<MockExamResultInput> Results);
