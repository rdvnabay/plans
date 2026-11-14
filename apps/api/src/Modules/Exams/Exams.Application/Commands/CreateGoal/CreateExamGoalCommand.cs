using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Exams.Application.Contracts;
using PersonalHub.Modules.Exams.Contracts;

namespace PersonalHub.Modules.Exams.Application.Commands.CreateGoal;

public sealed record CreateExamGoalCommand(
    string UserId,
    ExamType ExamType,
    ExamGoalPeriod Period,
    ExamGoalMetric Metric,
    ExamGoalScope Scope,
    Guid? SubjectId,
    Guid? TopicId,
    double TargetValue) : ICommand<ExamGoalDto>, IExamGoalInput;
