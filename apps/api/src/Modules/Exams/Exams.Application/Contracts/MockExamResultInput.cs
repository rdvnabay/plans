namespace PersonalHub.Modules.Exams.Application.Contracts;

public sealed record MockExamResultInput(Guid SubjectId, string SubjectName, Guid? TopicId, string? TopicName,
    int CorrectCount, int IncorrectCount, int EmptyCount, int DurationMinutes, string? Notes);
