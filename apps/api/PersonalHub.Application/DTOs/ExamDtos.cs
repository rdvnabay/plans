using PersonalHub.Domain.Entities;
using PersonalHub.Domain.Enums;

namespace PersonalHub.Application.DTOs;

public record CreateSubjectRequest(string Name, string? Icon);
public record UpdateSubjectRequest(string Name, string? Icon);
public record CreateTopicRequest(string Name, int Order = 1);

public record ExamProgressDto(
    string SubjectId,
    string SubjectName,
    string TopicId,
    string TopicName,
    int TotalMinutes,
    int SessionCount,
    int CorrectCount,
    int IncorrectCount,
    int TotalCount,
    double NetScore,
    double AccuracyPercentage,
    int MasteryScore,
    DateTime? LastStudiedAt
);

public record TimeframeStatDto(
    string Label,            // e.g. "Pzt", "01 May", "Hafta 12", "Oca"
    string DateKey,          // e.g. "2026-05-10"
    int Minutes,
    int Questions,
    int Correct,
    int Incorrect,
    double NetScore
);

public record ExamAnalyticsResponse(
    ExamType ExamType,
    string Timeframe,        // "daily" | "weekly" | "monthly" | "yearly"
    int TotalMinutes,
    int TotalQuestions,
    int TotalCorrect,
    int TotalIncorrect,
    double TotalNet,
    double OverallAccuracy,
    List<TimeframeStatDto> Timeline,
    List<ExamProgressDto> SubjectBreakdown
);

public record ExamSummaryResponse(
    ExamType ExamType,
    int TotalMinutes,
    int TotalQuestions,
    int TotalCorrect,
    int TotalIncorrect,
    double TotalNet,
    double OverallAccuracy,
    List<ExamProgressDto> TopicProgresses,
    List<ExamProgressDto> WeakestTopics
);
