using PersonalHub.BuildingBlocks.Domain;

namespace PersonalHub.Domain.Tech;

public sealed class TechTopic : Entity<TechTopicId>
{
    private readonly List<TechResource> _resources = [];

    private TechTopic()
    {
    }

    private TechTopic(TechTopicId id) : base(id)
    {
    }

    public TechPhaseId PhaseId { get; private set; }
    public string Title { get; private set; } = string.Empty;
    public string Tag { get; private set; } = "dev";
    public int Order { get; private set; }
    public IReadOnlyCollection<TechResource> Resources => _resources.AsReadOnly();

    public static TechTopic Create(
        TechTopicId id,
        TechPhaseId phaseId,
        string title,
        string tag,
        int order)
    {
        if (id.Value == Guid.Empty)
            throw new ArgumentException("Topic ID is required.", nameof(id));
        if (phaseId.Value == Guid.Empty)
            throw new ArgumentException("Phase ID is required.", nameof(phaseId));
        ArgumentException.ThrowIfNullOrWhiteSpace(title);

        ArgumentOutOfRangeException.ThrowIfLessThan(order, 1);

        return new TechTopic(id)
        {
            PhaseId = phaseId,
            Title = title.Trim(),
            Tag = NormalizeTag(tag),
            Order = order
        };
    }

    internal void Revise(string title, string tag, int order)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(title);

        ArgumentOutOfRangeException.ThrowIfLessThan(order, 1);

        Title = title.Trim();
        Tag = NormalizeTag(tag);
        Order = order;
    }

    internal void AddResource(TechResource resource)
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
