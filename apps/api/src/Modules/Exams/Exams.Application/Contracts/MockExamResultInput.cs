namespace PersonalHub.Modules.Exams.Application.Contracts;

public sealed record MockExamResultInput(string SubjectId, string SubjectName, string? TopicId, string? TopicName,
    int CorrectCount, int IncorrectCount, int EmptyCount, int DurationMinutes, string? Notes);
