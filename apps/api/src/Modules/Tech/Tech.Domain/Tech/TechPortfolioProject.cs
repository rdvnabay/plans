namespace PersonalHub.Domain.Tech;

public sealed class TechPortfolioProject
{
    private TechPortfolioProject()
    {
    }

    public Guid Id { get; private set; }
    public string UserId { get; private set; } = string.Empty;
    public string Title { get; private set; } = string.Empty;
    public string Description { get; private set; } = string.Empty;
    public string RepoUrl { get; private set; } = string.Empty;
    public string? LiveUrl { get; private set; }
    public List<string> TechStack { get; private set; } = [];
    public DateTime CreatedAt { get; private set; }

    public static TechPortfolioProject Create(
        Guid id,
        string userId,
        string title,
        string description,
        string repoUrl,
        string? liveUrl,
        IEnumerable<string> techStack,
        DateTime createdAt)
    {
        if (id == Guid.Empty)
            throw new ArgumentException("Project ID is required.", nameof(id));

        ArgumentException.ThrowIfNullOrWhiteSpace(userId);
        ArgumentException.ThrowIfNullOrWhiteSpace(title);
        ArgumentException.ThrowIfNullOrWhiteSpace(repoUrl);
        ArgumentNullException.ThrowIfNull(techStack);

        return new TechPortfolioProject
        {
            Id = id,
            UserId = userId.Trim(),
            Title = title.Trim(),
            Description = description?.Trim() ?? string.Empty,
            RepoUrl = repoUrl.Trim(),
            LiveUrl = string.IsNullOrWhiteSpace(liveUrl) ? null : liveUrl.Trim(),
            TechStack = techStack.Select(item => item.Trim()).ToList(),
            CreatedAt = createdAt
        };
    }
}
