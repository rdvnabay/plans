using PersonalHub.BuildingBlocks.Domain;

namespace PersonalHub.Domain.Tech;

internal sealed class TechPortfolioProject : AggregateRoot<TechPortfolioProjectId>
{
    private readonly List<string> _techStack = [];

    private TechPortfolioProject()
    {
    }

    private TechPortfolioProject(TechPortfolioProjectId id) : base(id)
    {
    }

    public string UserId { get; private set; } = string.Empty;
    public string Title { get; private set; } = string.Empty;
    public string Description { get; private set; } = string.Empty;
    public string RepoUrl { get; private set; } = string.Empty;
    public string? LiveUrl { get; private set; }
    public IReadOnlyCollection<string> TechStack => _techStack.AsReadOnly();
    public DateTime CreatedAt { get; private set; }

    public static TechPortfolioProject Create(
        TechPortfolioProjectId id,
        string userId,
        string title,
        string description,
        string repoUrl,
        string? liveUrl,
        IEnumerable<string> techStack,
        DateTime createdAt)
    {
        if (id.Value == Guid.Empty)
            throw new ArgumentException("Project ID is required.", nameof(id));

        ArgumentException.ThrowIfNullOrWhiteSpace(userId);
        ArgumentException.ThrowIfNullOrWhiteSpace(title);
        ArgumentException.ThrowIfNullOrWhiteSpace(repoUrl);
        ArgumentNullException.ThrowIfNull(techStack);

        var project = new TechPortfolioProject(id)
        {
            UserId = userId.Trim(),
            Title = title.Trim(),
            Description = description?.Trim() ?? string.Empty,
            RepoUrl = repoUrl.Trim(),
            LiveUrl = string.IsNullOrWhiteSpace(liveUrl) ? null : liveUrl.Trim(),
            CreatedAt = createdAt
        };

        project._techStack.AddRange(techStack.Select(item => item.Trim()));
        return project;
    }
}
