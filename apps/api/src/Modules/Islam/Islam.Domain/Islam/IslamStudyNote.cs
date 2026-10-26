namespace PersonalHub.Domain.Islam;

public class IslamStudyNote
{
    public Guid Id { get; private set; } = Guid.NewGuid();
    public string UserId { get; private set; } = string.Empty;
    public string TopicId { get; private set; } = string.Empty;
    public string Title { get; private set; } = string.Empty;
    public string Content { get; private set; } = string.Empty;
    public string? ReferenceSource { get; private set; }
    public DateTime CreatedAt { get; private set; }

    private IslamStudyNote() { }

    public static IslamStudyNote Create(
        string userId,
        string topicId,
        string title,
        string content,
        string? referenceSource,
        DateTime createdAt)
    {
        if (string.IsNullOrWhiteSpace(userId))
            throw new ArgumentException("A note must belong to a user.", nameof(userId));
        if (string.IsNullOrWhiteSpace(topicId))
            throw new ArgumentException("A topic is required for a note.", nameof(topicId));
        if (string.IsNullOrWhiteSpace(title))
            throw new ArgumentException("A note title is required.", nameof(title));
        if (string.IsNullOrWhiteSpace(content))
            throw new ArgumentException("Note content is required.", nameof(content));

        return new IslamStudyNote
        {
            UserId = userId,
            TopicId = topicId,
            Title = title.Trim(),
            Content = content.Trim(),
            ReferenceSource = string.IsNullOrWhiteSpace(referenceSource) ? null : referenceSource.Trim(),
            CreatedAt = createdAt
        };
    }
}
