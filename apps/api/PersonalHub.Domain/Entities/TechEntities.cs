using PersonalHub.Domain.Enums;
using PersonalHub.Domain.Exceptions;

namespace PersonalHub.Domain.Entities;

public class TechPhase
{
    public string Id { get; set; } = string.Empty;
    public string PhaseNumber { get; set; } = string.Empty; // 01, 02...
    public string Title { get; set; } = string.Empty;
    public string Subtitle { get; set; } = string.Empty;
    public int Order { get; set; }
    public List<TechTopic> Topics { get; set; } = new();

    public void AddTopic(TechTopic topic)
    {
        ArgumentNullException.ThrowIfNull(topic);
        ArgumentException.ThrowIfNullOrWhiteSpace(topic.Id);
        if (Topics.Any(existing => existing.Id == topic.Id))
            throw new DuplicateEntityException($"Topic already exists: {topic.Id}");
        topic.Revise(topic.Title, topic.Tag, topic.Order);
        topic.PhaseId = Id;
        Topics.Add(topic);
    }

    public TechTopic ReviseTopic(string topicId, string title, string tag, int order)
    {
        var topic = FindTopic(topicId);
        topic.Revise(title, tag, order);
        return topic;
    }

    public void RemoveTopic(string topicId) => Topics.Remove(FindTopic(topicId));

    private TechTopic FindTopic(string topicId) => Topics.FirstOrDefault(topic => topic.Id == topicId)
        ?? throw new KeyNotFoundException($"Topic not found in phase: {topicId}");
}

public class TechTopic
{
    public string Id { get; set; } = string.Empty;
    public string PhaseId { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string Tag { get; set; } = "dev"; // dev, ai, math
    public int Order { get; set; }
    public List<TechResource> Resources { get; set; } = new();

    public void Revise(string title, string tag, int order)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(title);
        if (order < 1) throw new ArgumentOutOfRangeException(nameof(order));
        Title = title.Trim();
        Tag = string.IsNullOrWhiteSpace(tag) ? "dev" : tag.Trim();
        Order = order;
    }

    public void AddResource(TechResource resource)
    {
        ArgumentNullException.ThrowIfNull(resource);
        if (resource.TopicId != Id) throw new InvalidOperationException("Resource must belong to this topic.");
        if (Resources.Any(existing => existing.Id == resource.Id))
            throw new DuplicateEntityException($"Resource already exists: {resource.Id}");
        Resources.Add(resource);
    }

}

public class TechResource
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string TopicId { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string Url { get; set; } = string.Empty;
    public ResourceType Type { get; set; } = ResourceType.Article;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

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

public sealed class TechResourceProgress
{
    private TechResourceProgress() { }

    public Guid Id { get; private set; }
    public string UserId { get; private set; } = string.Empty;
    public Guid ResourceId { get; private set; }
    public bool IsCompleted { get; private set; }
    public DateTime UpdatedAt { get; private set; }

    public static TechResourceProgress Create(string userId, Guid resourceId, DateTime updatedAt)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(userId);
        if (resourceId == Guid.Empty) throw new ArgumentException("A resource is required.", nameof(resourceId));

        return new TechResourceProgress
        {
            Id = Guid.NewGuid(),
            UserId = userId,
            ResourceId = resourceId,
            UpdatedAt = updatedAt
        };
    }

    public void Toggle(DateTime updatedAt)
    {
        IsCompleted = !IsCompleted;
        UpdatedAt = updatedAt;
    }
}

public class TechPortfolioProject
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string UserId { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string RepoUrl { get; set; } = string.Empty;
    public string? LiveUrl { get; set; }
    public List<string> TechStack { get; set; } = new();
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
