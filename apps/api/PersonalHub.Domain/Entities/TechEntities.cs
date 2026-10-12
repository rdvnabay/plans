using PersonalHub.Domain.Enums;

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
            throw new InvalidOperationException($"Topic already exists: {topic.Id}");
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

    public void UpdateTopicStatus(string topicId, TechTopicStatus status) => FindTopic(topicId).SetStatus(status);

    private TechTopic FindTopic(string topicId) => Topics.FirstOrDefault(topic => topic.Id == topicId)
        ?? throw new KeyNotFoundException($"Topic not found in phase: {topicId}");
}

public class TechTopic
{
    public string Id { get; set; } = string.Empty;
    public string PhaseId { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string Tag { get; set; } = "dev"; // dev, ai, math
    public TechTopicStatus Status { get; set; } = TechTopicStatus.Planned;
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

    public void SetStatus(TechTopicStatus status)
    {
        if (!Enum.IsDefined(status)) throw new ArgumentOutOfRangeException(nameof(status));
        Status = status;
    }

    public void AddResource(TechResource resource)
    {
        ArgumentNullException.ThrowIfNull(resource);
        if (resource.TopicId != Id) throw new InvalidOperationException("Resource must belong to this topic.");
        if (Resources.Any(existing => existing.Id == resource.Id))
            throw new InvalidOperationException($"Resource already exists: {resource.Id}");
        Resources.Add(resource);
    }

    public void ToggleResource(Guid resourceId)
    {
        var resource = Resources.FirstOrDefault(item => item.Id == resourceId)
            ?? throw new KeyNotFoundException($"Resource not found in topic: {resourceId}");
        resource.IsCompleted = !resource.IsCompleted;
    }
}

public class TechResource
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string TopicId { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string Url { get; set; } = string.Empty;
    public ResourceType Type { get; set; } = ResourceType.Article;
    public bool IsCompleted { get; set; } = false;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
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
