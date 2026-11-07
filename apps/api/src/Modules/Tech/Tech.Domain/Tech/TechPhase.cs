using PersonalHub.BuildingBlocks.Domain;

namespace PersonalHub.Domain.Tech;

public sealed class TechPhase : AggregateRoot<TechPhaseId>
{
    private readonly List<TechTopic> _topics = [];

    private TechPhase()
    {
    }

    private TechPhase(TechPhaseId id) : base(id)
    {
    }

    public string PhaseNumber { get; private set; } = string.Empty;
    public string Title { get; private set; } = string.Empty;
    public string Subtitle { get; private set; } = string.Empty;
    public int Order { get; private set; }
    public IReadOnlyCollection<TechTopic> Topics => _topics.AsReadOnly();

    public static TechPhase Create(
        TechPhaseId id,
        string phaseNumber,
        string title,
        string subtitle,
        int order)
    {
        if (id.Value == Guid.Empty)
            throw new ArgumentException("Phase ID is required.", nameof(id));

        ArgumentException.ThrowIfNullOrWhiteSpace(phaseNumber);
        ArgumentException.ThrowIfNullOrWhiteSpace(title);
        ArgumentException.ThrowIfNullOrWhiteSpace(subtitle);

        ArgumentOutOfRangeException.ThrowIfLessThan(order, 1);

        return new TechPhase(id)
        {
            PhaseNumber = phaseNumber.Trim(),
            Title = title.Trim(),
            Subtitle = subtitle.Trim(),
            Order = order
        };
    }

    public void AddTopic(TechTopic topic)
    {
        ArgumentNullException.ThrowIfNull(topic);

        if (topic.Id.Value == Guid.Empty)
            throw new ArgumentException("Topic ID is required.", nameof(topic));

        if (topic.PhaseId != Id)
            throw new TechDomainRuleViolationException("Topic must belong to this phase.");

        if (_topics.Any(existing => existing.Id == topic.Id))
            throw new TechDomainRuleViolationException($"Topic already exists: {topic.Id}");

        _topics.Add(topic);
    }

    public TechTopic ReviseTopic(TechTopicId topicId, string title, string tag, int order)
    {
        var topic = FindTopic(topicId);
        topic.Revise(title, tag, order);
        return topic;
    }

    public void AddResource(TechTopicId topicId, TechResource resource)
    {
        var topic = FindTopic(topicId);
        topic.AddResource(resource);
    }

    public void RemoveTopic(TechTopicId topicId) => _topics.Remove(FindTopic(topicId));

    private TechTopic FindTopic(TechTopicId topicId) =>
        _topics.FirstOrDefault(topic => topic.Id == topicId)
        ?? throw new KeyNotFoundException($"Topic not found in phase: {topicId}");
}
