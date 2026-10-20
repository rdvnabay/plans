using PersonalHub.Domain.Exceptions;

namespace PersonalHub.Domain.Exams;

public sealed class MockExamResult
{
    private MockExamResult() { }

    public Guid Id { get; private set; }
    public Guid MockExamId { get; private set; }
    public string SubjectId { get; private set; } = string.Empty;
    public string SubjectName { get; private set; } = string.Empty;
    public string? TopicId { get; private set; }
    public string? TopicName { get; private set; }
    public int CorrectCount { get; private set; }
    public int IncorrectCount { get; private set; }
    public int EmptyCount { get; private set; }
    public int TotalCount => CorrectCount + IncorrectCount + EmptyCount;
    public double NetScore { get; private set; }
    public int DurationMinutes { get; private set; }
    public string? Notes { get; private set; }

    public static MockExamResult Create(string subjectId, string subjectName, string? topicId, string? topicName,
        int correct, int incorrect, int empty, int durationMinutes, string? notes, double wrongAnswerDivisor)
    {
        if (string.IsNullOrWhiteSpace(subjectId) || string.IsNullOrWhiteSpace(subjectName))
            throw new DomainRuleViolationException("A mock exam result must reference a subject.");
        if (correct < 0 || incorrect < 0 || empty < 0 || durationMinutes < 0)
            throw new DomainRuleViolationException("Mock exam answer counts and duration cannot be negative.");
        // A zero divisor makes the net score infinite; a negative one rewards wrong answers.
        if (!double.IsFinite(wrongAnswerDivisor) || wrongAnswerDivisor <= 0)
            throw new DomainRuleViolationException("The wrong answer divisor must be a positive number.");

        return new MockExamResult
        {
            Id = Guid.NewGuid(),
            SubjectId = subjectId.Trim(),
            SubjectName = subjectName.Trim(),
            TopicId = string.IsNullOrWhiteSpace(topicId) ? null : topicId.Trim(),
            TopicName = string.IsNullOrWhiteSpace(topicName) ? null : topicName.Trim(),
            CorrectCount = correct,
            IncorrectCount = incorrect,
            EmptyCount = empty,
            NetScore = correct - incorrect / wrongAnswerDivisor,
            DurationMinutes = durationMinutes,
            Notes = string.IsNullOrWhiteSpace(notes) ? null : notes.Trim(),
        };
    }
}
