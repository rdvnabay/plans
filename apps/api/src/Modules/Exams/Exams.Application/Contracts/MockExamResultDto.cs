namespace PersonalHub.Modules.Exams.Application.Contracts;

public sealed record MockExamResultDto(Guid Id, Guid SubjectId, string SubjectName, Guid? TopicId, string? TopicName,
    int CorrectCount, int IncorrectCount, int EmptyCount, int TotalCount, double NetScore, int DurationMinutes, string? Notes);
