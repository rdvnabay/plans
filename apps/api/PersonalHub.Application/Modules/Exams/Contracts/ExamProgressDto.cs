namespace PersonalHub.Application.Modules.Exams.Contracts;

public record ExamProgressDto(
    string SubjectId, string SubjectName, string TopicId, string TopicName,
    int TotalMinutes, int SessionCount, int CorrectCount, int IncorrectCount,
    int TotalCount, double NetScore, double AccuracyPercentage, int MasteryScore,
    DateTime? LastStudiedAt);
