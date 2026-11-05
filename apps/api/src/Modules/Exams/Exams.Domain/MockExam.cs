using PersonalHub.BuildingBlocks.Domain;

namespace PersonalHub.Modules.Exams.Domain;

public sealed class MockExam
{
    private MockExam() { }

    public Guid Id { get; private set; }
    public string UserId { get; private set; } = string.Empty;
    public ExamType ExamType { get; private set; }
    public MockExamScope Scope { get; private set; }
    public string Title { get; private set; } = string.Empty;
    public DateTime TakenAt { get; private set; }
    public int DurationMinutes { get; private set; }
    public double TotalNet { get; private set; }
    public string? Notes { get; private set; }
    public string? StudyNotes { get; private set; }
    public string? ReviewTopics { get; private set; }
    public DateTime CreatedAt { get; private set; }
    public List<MockExamResult> Results { get; private set; } = [];

    public static MockExam Create(
        Guid id,
        string userId,
        ExamType examType,
        MockExamScope scope,
        string title,
        DateTime takenAt,
        int durationMinutes,
        string? notes,
        string? studyNotes,
        string? reviewTopics,
        IEnumerable<MockExamResult> results,
        DateTime createdAt)
    {
        if (id == Guid.Empty)
            throw new DomainRuleViolationException("A mock exam must have an identity.");
        if (string.IsNullOrWhiteSpace(userId))
            throw new DomainRuleViolationException("A mock exam must belong to a user.");
        if (string.IsNullOrWhiteSpace(title))
            throw new DomainRuleViolationException("A mock exam must have a title.");
        if (durationMinutes < 0)
            throw new DomainRuleViolationException("Mock exam duration cannot be negative.");

        var examResults = results.ToList();
        if (examResults.Count == 0)
            throw new DomainRuleViolationException("A mock exam must have at least one result.");
        if (examResults.Any(result => result.MockExamId != id))
            throw new DomainRuleViolationException("Every result must belong to the mock exam.");

        return new MockExam
        {
            Id = id,
            UserId = userId,
            ExamType = examType,
            Scope = scope,
            Title = title.Trim(),
            TakenAt = takenAt,
            DurationMinutes = durationMinutes,
            Notes = Clean(notes),
            StudyNotes = Clean(studyNotes),
            ReviewTopics = Clean(reviewTopics),
            CreatedAt = createdAt,
            Results = examResults,
            TotalNet = ExamNetRule.Total(examResults.Select(result => result.NetScore))
        };
    }

    private static string? Clean(string? value) => string.IsNullOrWhiteSpace(value) ? null : value.Trim();
}
