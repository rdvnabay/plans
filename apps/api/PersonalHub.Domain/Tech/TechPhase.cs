using PersonalHub.Domain.Exceptions;

namespace PersonalHub.Domain.Tech;

public class TechPhase
{
    public string Id { get; set; } = string.Empty;
    public string PhaseNumber { get; set; } = string.Empty; // 01, 02...
    public string Title { get; set; } = string.Empty;
    public string Subtitle { get; set; } = string.Empty;
    public int Order { get; set; }
    public List<TechTopic> Topics { get; set; } = new();

    public void AddTopic(TechTopic topic)
    {
        ArgumentNullException.ThrowIfNull(topic);
        ArgumentException.ThrowIfNullOrWhiteSpace(topic.Id);
        if (Topics.Any(existing => existing.Id == topic.Id))
            throw new DuplicateEntityException($"Topic already exists: {topic.Id}");
        topic.Revise(topic.Title, topic.Tag, topic.Order);
        topic.PhaseId = Id;
        Topics.Add(topic);
    }

    public TechTopic ReviseTopic(string topicId, string title, string tag, int order)
    {
        var topic = FindTopic(topicId);
        topic.Revise(title, tag, order);
        return topic;
    }

    public void RemoveTopic(string topicId) => Topics.Remove(FindTopic(topicId));

    private TechTopic FindTopic(string topicId) => Topics.FirstOrDefault(topic => topic.Id == topicId)
        ?? throw new KeyNotFoundException($"Topic not found in phase: {topicId}");
}
