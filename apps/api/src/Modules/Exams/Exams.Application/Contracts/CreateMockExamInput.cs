namespace PersonalHub.Modules.Exams.Application.Contracts;

public sealed record CreateMockExamInput(PersonalHub.Modules.Exams.Contracts.ExamType ExamType, PersonalHub.Modules.Exams.Contracts.MockExamScope Scope, string Title, DateTime TakenAt, int DurationMinutes, string? Notes, string? StudyNotes, string? ReviewTopics, List<MockExamResultInput> Results);
