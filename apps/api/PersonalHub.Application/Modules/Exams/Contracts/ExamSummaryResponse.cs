using PersonalHub.Domain.Exams;

namespace PersonalHub.Application.Modules.Exams.Contracts;

public record ExamSummaryResponse(
    ExamType ExamType, int TotalMinutes, int TotalQuestions, int TotalCorrect,
    int TotalIncorrect, double TotalNet, double OverallAccuracy,
    List<ExamProgressDto> TopicProgresses, List<ExamProgressDto> WeakestTopics);
