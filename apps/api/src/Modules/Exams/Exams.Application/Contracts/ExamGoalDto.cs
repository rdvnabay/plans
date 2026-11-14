using PersonalHub.Modules.Exams.Contracts;

namespace PersonalHub.Modules.Exams.Application.Contracts;

public sealed record ExamGoalDto(
    Guid Id,
    ExamType ExamType,
    ExamGoalPeriod Period,
    ExamGoalMetric Metric,
    ExamGoalScope Scope,
    Guid? SubjectId,
    string? SubjectName,
    Guid? TopicId,
    string? TopicName,
    double TargetValue,
    double CurrentValue,
    double ProgressPercent,
    bool IsCompleted,
    DateTime CreatedAt,
    DateTime UpdatedAt);
