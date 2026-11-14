using PersonalHub.Modules.Exams.Contracts;

namespace PersonalHub.Modules.Exams.Api.Endpoints;

internal sealed record CreateExamGoalRequest(
    ExamType ExamType,
    ExamGoalPeriod Period,
    ExamGoalMetric Metric,
    ExamGoalScope Scope,
    Guid? SubjectId,
    Guid? TopicId,
    double TargetValue);
