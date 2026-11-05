namespace PersonalHub.Domain.Tech;

public sealed class TechTopic
{
    private readonly List<TechResource> _resources = [];

    private TechTopic()
    {
    }

    public string Id { get; private set; } = string.Empty;
    public string PhaseId { get; private set; } = string.Empty;
    public string Title { get; private set; } = string.Empty;
    public string Tag { get; private set; } = "dev";
    public int Order { get; private set; }
    public IReadOnlyCollection<TechResource> Resources => _resources.AsReadOnly();

    public static TechTopic Create(
        string id,
        string phaseId,
        string title,
        string tag,
        int order)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(id);
        ArgumentException.ThrowIfNullOrWhiteSpace(phaseId);
        ArgumentException.ThrowIfNullOrWhiteSpace(title);

        if (order < 1)
            throw new ArgumentOutOfRangeException(nameof(order));

        return new TechTopic
        {
            Id = id.Trim(),
            PhaseId = phaseId.Trim(),
            Title = title.Trim(),
            Tag = NormalizeTag(tag),
            Order = order
        };
    }

    public void Revise(string title, string tag, int order)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(title);

        if (order < 1)
            throw new ArgumentOutOfRangeException(nameof(order));

        Title = title.Trim();
        Tag = NormalizeTag(tag);
        Order = order;
    }

    public void AddResource(TechResource resource)
    {
        ArgumentNullException.ThrowIfNull(resource);

        if (resource.TopicId != Id)
            throw new TechDomainRuleViolationException("Resource must belong to this topic.");

        if (_resources.Any(existing => existing.Id == resource.Id))
            throw new TechDomainRuleViolationException($"Resource already exists: {resource.Id}");

        _resources.Add(resource);
    }

    private static string NormalizeTag(string tag) =>
        string.IsNullOrWhiteSpace(tag) ? "dev" : tag.Trim();
}
