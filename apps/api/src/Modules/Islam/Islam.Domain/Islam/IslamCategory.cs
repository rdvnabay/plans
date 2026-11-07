using PersonalHub.BuildingBlocks.Domain;

namespace PersonalHub.Domain.Islam;

public sealed class IslamCategory : AggregateRoot<IslamCategoryId>
{
    private readonly List<IslamTopic> _topics = [];

    private IslamCategory()
    {
    }

    private IslamCategory(IslamCategoryId id) : base(id)
    {
    }

    public string Name { get; private set; } = string.Empty;
    public string Icon { get; private set; } = string.Empty;
    public string Color { get; private set; } = string.Empty;
    public IReadOnlyCollection<IslamTopic> Topics => _topics.AsReadOnly();

    public static IslamCategory Create(IslamCategoryId id, string name, string icon, string color)
    {
        if (id.Value == Guid.Empty)
            throw new ArgumentException("A category identity is required.", nameof(id));
        ArgumentException.ThrowIfNullOrWhiteSpace(name);

        return new IslamCategory(id)
        {
            Name = name.Trim(),
            Icon = string.IsNullOrWhiteSpace(icon) ? string.Empty : icon.Trim(),
            Color = string.IsNullOrWhiteSpace(color) ? string.Empty : color.Trim()
        };
    }

    public IslamTopic AddTopic(IslamTopicId topicId, string title, string description, int order)
    {
        if (topicId.Value == Guid.Empty)
            throw new ArgumentException("A topic identity is required.", nameof(topicId));
        if (_topics.Any(topic => topic.Id == topicId))
            throw new DomainRuleViolationException($"Topic already exists: {topicId}");

        var topic = IslamTopic.Create(topicId, Id, title, description, order);
        _topics.Add(topic);
        return topic;
    }

    public IslamTopic UpdateTopic(IslamTopicId topicId, string title, string description, int order)
    {
        var topic = FindTopic(topicId);
        topic.UpdateDetails(title, description, order);
        return topic;
    }

    public void RemoveTopic(IslamTopicId topicId) => _topics.Remove(FindTopic(topicId));

    private IslamTopic FindTopic(IslamTopicId topicId) =>
        _topics.FirstOrDefault(item => item.Id == topicId)
        ?? throw new KeyNotFoundException($"Topic not found: {topicId}");
}
