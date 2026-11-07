using PersonalHub.BuildingBlocks.Domain;

namespace PersonalHub.Domain.Tech;

public sealed class TechResource : Entity<TechResourceId>
{
    private TechResource()
    {
    }

    private TechResource(TechResourceId id) : base(id)
    {
    }

    public TechTopicId TopicId { get; private set; }
    public string Title { get; private set; } = string.Empty;
    public string Url { get; private set; } = string.Empty;
    public ResourceType Type { get; private set; } = ResourceType.Article;
    public DateTime CreatedAt { get; private set; }

    public static TechResource Create(
        TechResourceId id,
        TechTopicId topicId,
        string title,
        string url,
        ResourceType type,
        DateTime createdAt)
    {
        if (id.Value == Guid.Empty)
            throw new ArgumentException("Resource ID is required.", nameof(id));

        if (topicId.Value == Guid.Empty)
            throw new ArgumentException("Topic ID is required.", nameof(topicId));

        ArgumentException.ThrowIfNullOrWhiteSpace(title);
        ArgumentException.ThrowIfNullOrWhiteSpace(url);

        if (!Enum.IsDefined(type))
            throw new ArgumentOutOfRangeException(nameof(type));

        return new TechResource(id)
        {
            TopicId = topicId,
            Title = title.Trim(),
            Url = url.Trim(),
            Type = type,
            CreatedAt = createdAt
        };
    }
}
