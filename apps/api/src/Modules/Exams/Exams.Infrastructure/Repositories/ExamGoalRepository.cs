using Microsoft.EntityFrameworkCore;
using PersonalHub.Modules.Exams.Domain;
using PersonalHub.Modules.Exams.Domain.Abstractions;
using PersonalHub.Modules.Exams.Infrastructure.Persistence;

namespace PersonalHub.Modules.Exams.Infrastructure.Repositories;

internal sealed class ExamGoalRepository(ExamsDbContext context) : IExamGoalRepository
{
    public async Task<IReadOnlyList<ExamGoal>> GetByExamAsync(
        string userId,
        ExamType examType,
        CancellationToken cancellationToken = default) =>
        await context.ExamGoals
            .AsNoTracking()
            .Where(goal => goal.UserId == userId && goal.ExamType == examType)
            .OrderBy(goal => goal.CreatedAt)
            .ToListAsync(cancellationToken);

    public Task<ExamGoal?> GetTrackedAsync(
        string userId,
        ExamGoalId id,
        CancellationToken cancellationToken = default) =>
        context.ExamGoals
            .FirstOrDefaultAsync(goal => goal.UserId == userId && goal.Id == id, cancellationToken);

    public Task<bool> ExistsAsync(
        string userId,
        ExamType examType,
        ExamGoalPeriod period,
        ExamGoalMetric metric,
        ExamGoalScope scope,
        ExamSubjectId? subjectId,
        ExamTopicId? topicId,
        ExamGoalId? excludeId = null,
        CancellationToken cancellationToken = default) =>
        context.ExamGoals
            .AsNoTracking()
            .AnyAsync(
                goal => goal.UserId == userId
                    && goal.ExamType == examType
                    && goal.Period == period
                    && goal.Metric == metric
                    && goal.Scope == scope
                    && goal.SubjectId == subjectId
                    && goal.TopicId == topicId
                    && (!excludeId.HasValue || goal.Id != excludeId.Value),
                cancellationToken);

    public void Add(ExamGoal goal) => context.ExamGoals.Add(goal);

    public void Remove(ExamGoal goal) => context.ExamGoals.Remove(goal);
}
