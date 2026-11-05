using PersonalHub.BuildingBlocks.Domain;

namespace PersonalHub.Domain.Islam;

public sealed class IslamCategory : AggregateRoot<string>
{
    private readonly List<IslamTopic> _topics = [];

    private IslamCategory()
    {
    }

    private IslamCategory(string id) : base(id)
    {
    }

    public string Name { get; private set; } = string.Empty;
    public string Icon { get; private set; } = string.Empty;
    public string Color { get; private set; } = string.Empty;
    public IReadOnlyCollection<IslamTopic> Topics => _topics.AsReadOnly();

    public static IslamCategory Create(string id, string name, string icon, string color)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(id);
        ArgumentException.ThrowIfNullOrWhiteSpace(name);

        return new IslamCategory(id.Trim())
        {
            Name = name.Trim(),
            Icon = string.IsNullOrWhiteSpace(icon) ? string.Empty : icon.Trim(),
            Color = string.IsNullOrWhiteSpace(color) ? string.Empty : color.Trim()
        };
    }

    public IslamTopic AddTopic(string topicId, string title, string description, int order)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(topicId);
        if (_topics.Any(topic => topic.Id == topicId.Trim()))
            throw new DomainRuleViolationException($"Topic already exists: {topicId}");

        var topic = IslamTopic.Create(topicId, Id, title, description, order);
        _topics.Add(topic);
        return topic;
    }

    public IslamTopic UpdateTopic(string topicId, string title, string description, int order)
    {
        var topic = FindTopic(topicId);
        topic.UpdateDetails(title, description, order);
        return topic;
    }

    public void RemoveTopic(string topicId) => _topics.Remove(FindTopic(topicId));

    private IslamTopic FindTopic(string topicId) =>
        _topics.FirstOrDefault(item => item.Id == topicId)
        ?? throw new KeyNotFoundException($"Topic not found: {topicId}");
}
