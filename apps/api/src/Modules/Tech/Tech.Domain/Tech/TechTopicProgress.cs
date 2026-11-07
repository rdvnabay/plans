using PersonalHub.BuildingBlocks.Domain;

namespace PersonalHub.Domain.Tech;

internal sealed class TechTopicProgress : AggregateRoot<TechTopicProgressId>
{
    private TechTopicProgress() { }

    private TechTopicProgress(TechTopicProgressId id) : base(id) { }

    public string UserId { get; private set; } = string.Empty;
    public TechTopicId TopicId { get; private set; }
    public TechTopicStatus Status { get; private set; }
    public DateTime UpdatedAt { get; private set; }

    public static TechTopicProgress Create(
        TechTopicProgressId id,
        string userId,
        TechTopicId topicId,
        TechTopicStatus status,
        DateTime updatedAt)
    {
        if (id.Value == Guid.Empty)
            throw new ArgumentException("A topic progress record must have an identity.", nameof(id));
        ArgumentException.ThrowIfNullOrWhiteSpace(userId);
        if (topicId.Value == Guid.Empty)
            throw new ArgumentException("A topic is required.", nameof(topicId));

        if (!Enum.IsDefined(status))
            throw new ArgumentOutOfRangeException(nameof(status));

        return new TechTopicProgress(id)
        {
            UserId = userId,
            TopicId = topicId,
            Status = status,
            UpdatedAt = updatedAt
        };
    }

    public void ChangeStatus(TechTopicStatus status, DateTime updatedAt)
    {
        if (!Enum.IsDefined(status))
            throw new ArgumentOutOfRangeException(nameof(status));

        Status = status;
        UpdatedAt = updatedAt;
    }
}
