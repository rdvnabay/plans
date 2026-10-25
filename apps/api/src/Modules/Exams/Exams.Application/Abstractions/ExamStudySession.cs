namespace PersonalHub.Modules.Exams.Application.Abstractions;

public sealed record ExamStudySession(string SubjectId, int DurationMinutes, int? CorrectCount, int? IncorrectCount, int? EmptyCount, int? TotalCount, DateTime CreatedAt);
