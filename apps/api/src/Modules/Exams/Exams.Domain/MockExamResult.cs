using PersonalHub.BuildingBlocks.Domain;

namespace PersonalHub.Modules.Exams.Domain;

public sealed class MockExamResult : Entity<MockExamResultId>
{
    private MockExamResult()
    {
    }

    private MockExamResult(MockExamResultId id) : base(id)
    {
    }

    public MockExamId MockExamId { get; private set; }
    public ExamSubjectId SubjectId { get; private set; }
    public string SubjectName { get; private set; } = string.Empty;
    public ExamTopicId? TopicId { get; private set; }
    public string? TopicName { get; private set; }
    public int CorrectCount { get; private set; }
    public int IncorrectCount { get; private set; }
    public int EmptyCount { get; private set; }
    public int TotalCount => CorrectCount + IncorrectCount + EmptyCount;
    public double NetScore { get; private set; }
    public int DurationMinutes { get; private set; }
    public string? Notes { get; private set; }

    public static MockExamResult Create(
        MockExamResultId id,
        MockExamId mockExamId,
        ExamSubjectId subjectId,
        string subjectName,
        ExamTopicId? topicId,
        string? topicName,
        int correct,
        int incorrect,
        int empty,
        int durationMinutes,
        string? notes,
        ExamType examType)
    {
        if (id.Value == Guid.Empty)
            throw new DomainRuleViolationException("A mock exam result must have an identity.");
        if (mockExamId.Value == Guid.Empty)
            throw new DomainRuleViolationException("A mock exam result must belong to a mock exam.");
        if (subjectId.Value == Guid.Empty || string.IsNullOrWhiteSpace(subjectName))
            throw new DomainRuleViolationException("A mock exam result must reference a subject.");
        if (correct < 0 || incorrect < 0 || empty < 0 || durationMinutes < 0)
            throw new DomainRuleViolationException("Mock exam answer counts and duration cannot be negative.");

        return new MockExamResult(id)
        {
            MockExamId = mockExamId,
            SubjectId = subjectId,
            SubjectName = subjectName.Trim(),
            TopicId = topicId is null || topicId.Value.Value == Guid.Empty ? null : topicId,
            TopicName = string.IsNullOrWhiteSpace(topicName) ? null : topicName.Trim(),
            CorrectCount = correct,
            IncorrectCount = incorrect,
            EmptyCount = empty,
            NetScore = ExamNetRule.Calculate(examType, correct, incorrect),
            DurationMinutes = durationMinutes,
            Notes = string.IsNullOrWhiteSpace(notes) ? null : notes.Trim()
        };
    }
}
