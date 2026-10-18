namespace PersonalHub.Application.Modules.Exams.Contracts;

public sealed record MockExamResultDto(Guid Id, string SubjectId, string SubjectName, string? TopicId, string? TopicName,
    int CorrectCount, int IncorrectCount, int EmptyCount, int TotalCount, double NetScore, int DurationMinutes, string? Notes);
