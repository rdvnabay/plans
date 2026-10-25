using PersonalHub.Modules.Exams.Contracts;

namespace PersonalHub.Modules.Exams.Application.Contracts;

public record ExamSummaryResponse(
    ExamType ExamType, int TotalMinutes, int TotalQuestions, int TotalCorrect,
    int TotalIncorrect, double TotalNet, double OverallAccuracy,
    List<ExamProgressDto> TopicProgresses, List<ExamProgressDto> WeakestTopics);
