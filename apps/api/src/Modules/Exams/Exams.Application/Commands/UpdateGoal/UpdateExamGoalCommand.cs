using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Exams.Application.Contracts;
using PersonalHub.Modules.Exams.Contracts;

namespace PersonalHub.Modules.Exams.Application.Commands.UpdateGoal;

public sealed record UpdateExamGoalCommand(
    string UserId,
    Guid GoalId,
    ExamGoalPeriod Period,
    ExamGoalMetric Metric,
    ExamGoalScope Scope,
    Guid? SubjectId,
    Guid? TopicId,
    double TargetValue) : ICommand<ExamGoalDto>, IExamGoalInput;
