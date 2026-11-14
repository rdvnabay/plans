namespace PersonalHub.Modules.Exams.Domain.Abstractions;

public interface IExamGoalRepository
{
    Task<IReadOnlyList<ExamGoal>> GetByExamAsync(
        string userId,
        ExamType examType,
        CancellationToken cancellationToken = default);

    Task<ExamGoal?> GetTrackedAsync(
        string userId,
        ExamGoalId id,
        CancellationToken cancellationToken = default);

    Task<bool> ExistsAsync(
        string userId,
        ExamType examType,
        ExamGoalPeriod period,
        ExamGoalMetric metric,
        ExamGoalScope scope,
        ExamSubjectId? subjectId,
        ExamTopicId? topicId,
        ExamGoalId? excludeId = null,
        CancellationToken cancellationToken = default);

    void Add(ExamGoal goal);

    void Remove(ExamGoal goal);
}
