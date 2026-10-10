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
