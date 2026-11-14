using PersonalHub.Modules.Exams.Contracts;

namespace PersonalHub.Modules.Exams.Application.Commands;

public interface IExamGoalInput
{
    ExamGoalPeriod Period { get; }

    ExamGoalMetric Metric { get; }

    ExamGoalScope Scope { get; }

    Guid? SubjectId { get; }

    Guid? TopicId { get; }

    double TargetValue { get; }
}
