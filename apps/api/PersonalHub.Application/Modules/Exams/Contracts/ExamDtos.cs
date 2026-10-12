using PersonalHub.Domain.Enums;

namespace PersonalHub.Application.Modules.Exams.Contracts;

public record CreateSubjectRequest(string Name, string? Icon);
public record UpdateSubjectRequest(string Name, string? Icon);
public record CreateTopicRequest(string Name, int Order = 1);

public record ExamProgressDto(
    string SubjectId, string SubjectName, string TopicId, string TopicName,
    int TotalMinutes, int SessionCount, int CorrectCount, int IncorrectCount,
    int TotalCount, double NetScore, double AccuracyPercentage, int MasteryScore,
    DateTime? LastStudiedAt);

public record TimeframeStatDto(
    string Label, string DateKey, int Minutes, int Questions,
    int Correct, int Incorrect, double NetScore);

public record ExamAnalyticsResponse(
    ExamType ExamType, string Timeframe, int TotalMinutes, int TotalQuestions,
    int TotalCorrect, int TotalIncorrect, double TotalNet, double OverallAccuracy,
    List<TimeframeStatDto> Timeline, List<ExamProgressDto> SubjectBreakdown);

public record ExamSummaryResponse(
    ExamType ExamType, int TotalMinutes, int TotalQuestions, int TotalCorrect,
    int TotalIncorrect, double TotalNet, double OverallAccuracy,
    List<ExamProgressDto> TopicProgresses, List<ExamProgressDto> WeakestTopics);
