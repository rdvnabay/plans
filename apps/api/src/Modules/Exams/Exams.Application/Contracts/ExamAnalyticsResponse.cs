using PersonalHub.Modules.Exams.Contracts;

namespace PersonalHub.Modules.Exams.Application.Contracts;

public record ExamAnalyticsResponse(
    ExamType ExamType, string Timeframe, int TotalMinutes, int TotalQuestions,
    int TotalCorrect, int TotalIncorrect, double TotalNet, double OverallAccuracy,
    List<TimeframeStatDto> Timeline, List<ExamProgressDto> SubjectBreakdown);
