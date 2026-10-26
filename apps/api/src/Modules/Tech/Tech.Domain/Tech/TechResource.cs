namespace PersonalHub.Domain.Tech;

public class TechResource
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string TopicId { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string Url { get; set; } = string.Empty;
    public ResourceType Type { get; set; } = ResourceType.Article;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
