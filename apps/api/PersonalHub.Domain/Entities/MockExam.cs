using PersonalHub.Domain.Enums;

namespace PersonalHub.Domain.Entities;

public enum MockExamScope
{
    Subject = 1,
    Topic = 2,
    FullExam = 3
}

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

    public static MockExam Create(string userId, ExamType examType, MockExamScope scope, string title,
        DateTime takenAt, int durationMinutes, string? notes, string? studyNotes, string? reviewTopics,
        IEnumerable<MockExamResult> results, DateTime createdAt)
    {
        var exam = new MockExam
        {
            Id = Guid.NewGuid(),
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
        };
        exam.Results = results.ToList();
        exam.TotalNet = exam.Results.Sum(result => result.NetScore);
        return exam;
    }

    private static string? Clean(string? value) => string.IsNullOrWhiteSpace(value) ? null : value.Trim();
}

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
