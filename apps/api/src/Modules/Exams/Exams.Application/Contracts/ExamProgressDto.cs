namespace PersonalHub.Modules.Exams.Application.Contracts;

public record ExamProgressDto(
    Guid SubjectId, string SubjectName, Guid TopicId, string TopicName,
    int TotalMinutes, int SessionCount, int CorrectCount, int IncorrectCount,
    int TotalCount, double NetScore, double AccuracyPercentage, int MasteryScore,
    DateTime? LastStudiedAt);
