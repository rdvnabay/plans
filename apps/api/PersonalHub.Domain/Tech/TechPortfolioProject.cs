namespace PersonalHub.Domain.Tech;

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
