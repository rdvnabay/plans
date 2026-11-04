using PersonalHub.Modules.Exams.Application.Contracts;
using PersonalHub.Modules.Exams.Contracts;

namespace PersonalHub.Modules.Exams.Api.Endpoints.CreateMockExam;

public sealed record CreateMockExamRequest(
    ExamType ExamType,
    MockExamScope Scope,
    string Title,
    DateTime TakenAt,
    int DurationMinutes,
    string? Notes,
    string? StudyNotes,
    string? ReviewTopics,
    List<MockExamResultInput> Results);