namespace PersonalHub.Domain.Tech;

public sealed class TechTopicProgress
{
    private TechTopicProgress() { }

    public Guid Id { get; private set; }
    public string UserId { get; private set; } = string.Empty;
    public string TopicId { get; private set; } = string.Empty;
    public TechTopicStatus Status { get; private set; }
    public DateTime UpdatedAt { get; private set; }

    public static TechTopicProgress Create(string userId, string topicId, TechTopicStatus status, DateTime updatedAt)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(userId);
        ArgumentException.ThrowIfNullOrWhiteSpace(topicId);
        if (!Enum.IsDefined(status)) throw new ArgumentOutOfRangeException(nameof(status));

        return new TechTopicProgress
        {
            Id = Guid.NewGuid(),
            UserId = userId,
            TopicId = topicId,
            Status = status,
            UpdatedAt = updatedAt
        };
    }

    public void ChangeStatus(TechTopicStatus status, DateTime updatedAt)
    {
        if (!Enum.IsDefined(status)) throw new ArgumentOutOfRangeException(nameof(status));
        Status = status;
        UpdatedAt = updatedAt;
    }
}
