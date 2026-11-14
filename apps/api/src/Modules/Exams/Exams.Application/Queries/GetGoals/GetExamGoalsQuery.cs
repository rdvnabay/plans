using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Exams.Application.Contracts;
using PersonalHub.Modules.Exams.Contracts;

namespace PersonalHub.Modules.Exams.Application.Queries.GetGoals;

public sealed record GetExamGoalsQuery(string UserId, ExamType ExamType) : IQuery<IReadOnlyList<ExamGoalDto>>;
