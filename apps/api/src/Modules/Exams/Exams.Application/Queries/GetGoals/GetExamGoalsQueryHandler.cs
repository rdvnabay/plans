using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Exams.Application.Contracts;
using PersonalHub.Modules.Exams.Application.Internal;
using PersonalHub.Modules.Exams.Application.Mapping;
using PersonalHub.Modules.Exams.Domain.Abstractions;

namespace PersonalHub.Modules.Exams.Application.Queries.GetGoals;

internal sealed class GetExamGoalsQueryHandler(
    IExamGoalRepository goalRepository,
    ExamGoalProgressLoader progressLoader) : IQueryHandler<GetExamGoalsQuery, IReadOnlyList<ExamGoalDto>>
{
    public async Task<IReadOnlyList<ExamGoalDto>> HandleAsync(
        GetExamGoalsQuery query,
        CancellationToken cancellationToken = default)
    {
        var examType = ExamMappings.ToDomain(query.ExamType);
        var goals = await goalRepository.GetByExamAsync(query.UserId, examType, cancellationToken);
        if (goals.Count == 0)
            return [];

        var context = await progressLoader.LoadAsync(query.UserId, examType, goals, cancellationToken);
        return goals.Select(goal => ExamGoalProgressProjection.ToDto(goal, context)).ToList();
    }
}
