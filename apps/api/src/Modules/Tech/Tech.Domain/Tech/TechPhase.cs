namespace PersonalHub.Domain.Tech;

public sealed class TechPhase
{
    private readonly List<TechTopic> _topics = [];

    private TechPhase()
    {
    }

    public string Id { get; private set; } = string.Empty;
    public string PhaseNumber { get; private set; } = string.Empty;
    public string Title { get; private set; } = string.Empty;
    public string Subtitle { get; private set; } = string.Empty;
    public int Order { get; private set; }
    public IReadOnlyCollection<TechTopic> Topics => _topics.AsReadOnly();

    public static TechPhase Create(
        string id,
        string phaseNumber,
        string title,
        string subtitle,
        int order)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(id);
        ArgumentException.ThrowIfNullOrWhiteSpace(phaseNumber);
        ArgumentException.ThrowIfNullOrWhiteSpace(title);
        ArgumentException.ThrowIfNullOrWhiteSpace(subtitle);

        if (order < 1)
            throw new ArgumentOutOfRangeException(nameof(order));

        return new TechPhase
        {
            Id = id.Trim(),
            PhaseNumber = phaseNumber.Trim(),
            Title = title.Trim(),
            Subtitle = subtitle.Trim(),
            Order = order
        };
    }

    public void AddTopic(TechTopic topic)
    {
        ArgumentNullException.ThrowIfNull(topic);
        ArgumentException.ThrowIfNullOrWhiteSpace(topic.Id);

        if (topic.PhaseId != Id)
            throw new TechDomainRuleViolationException("Topic must belong to this phase.");

        if (_topics.Any(existing => existing.Id == topic.Id))
            throw new TechDomainRuleViolationException($"Topic already exists: {topic.Id}");

        _topics.Add(topic);
    }

    public TechTopic ReviseTopic(string topicId, string title, string tag, int order)
    {
        var topic = FindTopic(topicId);
        topic.Revise(title, tag, order);
        return topic;
    }

    public void RemoveTopic(string topicId) => _topics.Remove(FindTopic(topicId));

    private TechTopic FindTopic(string topicId) =>
        _topics.FirstOrDefault(topic => topic.Id == topicId)
        ?? throw new KeyNotFoundException($"Topic not found in phase: {topicId}");
}
