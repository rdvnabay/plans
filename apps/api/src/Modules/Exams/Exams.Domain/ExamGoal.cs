using PersonalHub.BuildingBlocks.Domain;

namespace PersonalHub.Modules.Exams.Domain;

public sealed class ExamGoal : AggregateRoot<ExamGoalId>
{
    private ExamGoal()
    {
    }

    private ExamGoal(ExamGoalId id)
        : base(id)
    {
    }

    public string UserId { get; private set; } = string.Empty;
    public ExamType ExamType { get; private set; }
    public ExamGoalPeriod Period { get; private set; }
    public ExamGoalMetric Metric { get; private set; }
    public ExamGoalScope Scope { get; private set; }
    public ExamSubjectId? SubjectId { get; private set; }
    public ExamTopicId? TopicId { get; private set; }
    public double TargetValue { get; private set; }
    public DateTime CreatedAt { get; private set; }
    public DateTime UpdatedAt { get; private set; }

    public static ExamGoal Create(
        ExamGoalId id,
        string userId,
        ExamType examType,
        ExamGoalPeriod period,
        ExamGoalMetric metric,
        ExamGoalScope scope,
        ExamSubjectId? subjectId,
        ExamTopicId? topicId,
        double targetValue,
        DateTime createdAt)
    {
        if (id.Value == Guid.Empty)
            throw new DomainRuleViolationException("An exam goal must have an identity.");
        if (string.IsNullOrWhiteSpace(userId))
            throw new DomainRuleViolationException("An exam goal must belong to a user.");
        if (!Enum.IsDefined(examType))
            throw new DomainRuleViolationException("Exam type is invalid.");

        var goal = new ExamGoal(id)
        {
            UserId = userId.Trim(),
            ExamType = examType,
            CreatedAt = createdAt
        };

        goal.ApplyDetails(period, metric, scope, subjectId, topicId, targetValue, createdAt);
        return goal;
    }

    public void Update(
        ExamGoalPeriod period,
        ExamGoalMetric metric,
        ExamGoalScope scope,
        ExamSubjectId? subjectId,
        ExamTopicId? topicId,
        double targetValue,
        DateTime updatedAt)
    {
        ApplyDetails(period, metric, scope, subjectId, topicId, targetValue, updatedAt);
    }

    private void ApplyDetails(
        ExamGoalPeriod period,
        ExamGoalMetric metric,
        ExamGoalScope scope,
        ExamSubjectId? subjectId,
        ExamTopicId? topicId,
        double targetValue,
        DateTime updatedAt)
    {
        ValidateEnumsAndScope(period, metric, scope, subjectId, topicId);

        if (double.IsNaN(targetValue) || double.IsInfinity(targetValue) || targetValue <= 0)
            throw new DomainRuleViolationException("Goal target value must be greater than zero.");

        var normalizedTarget = metric == ExamGoalMetric.Net
            ? ExamNetRule.Round(targetValue)
            : Math.Round(targetValue, MidpointRounding.AwayFromZero);

        if (normalizedTarget <= 0)
            throw new DomainRuleViolationException("Goal target value must be greater than zero.");

        Period = period;
        Metric = metric;
        Scope = scope;
        SubjectId = scope == ExamGoalScope.Exam ? null : subjectId;
        TopicId = scope == ExamGoalScope.Topic ? topicId : null;
        TargetValue = normalizedTarget;
        UpdatedAt = updatedAt;
    }

    private static void ValidateEnumsAndScope(
        ExamGoalPeriod period,
        ExamGoalMetric metric,
        ExamGoalScope scope,
        ExamSubjectId? subjectId,
        ExamTopicId? topicId)
    {
        if (!Enum.IsDefined(period))
            throw new DomainRuleViolationException("Goal period is invalid.");
        if (!Enum.IsDefined(metric))
            throw new DomainRuleViolationException("Goal metric is invalid.");
        if (!Enum.IsDefined(scope))
            throw new DomainRuleViolationException("Goal scope is invalid.");
        if (period == ExamGoalPeriod.Overall && metric != ExamGoalMetric.Net)
            throw new DomainRuleViolationException("Overall period is only supported for net goals.");

        if (scope == ExamGoalScope.Exam && (subjectId is not null || topicId is not null))
            throw new DomainRuleViolationException("Exam-level goals cannot reference a subject or topic.");
        if (scope == ExamGoalScope.Subject && (subjectId is null || subjectId.Value.Value == Guid.Empty || topicId is not null))
            throw new DomainRuleViolationException("Subject-level goals must reference only a subject.");
        if (scope == ExamGoalScope.Topic && (subjectId is null || subjectId.Value.Value == Guid.Empty || topicId is null || topicId.Value.Value == Guid.Empty))
            throw new DomainRuleViolationException("Topic-level goals must reference both a subject and a topic.");
    }
}
