namespace PersonalHub.Domain.Islam;

public class IslamCategory
{
    public string Id { get; private set; } = string.Empty;
    public string Name { get; private set; } = string.Empty;
    public string Icon { get; private set; } = string.Empty;
    public string Color { get; private set; } = string.Empty;
    public List<IslamTopic> Topics { get; set; } = new();

    private IslamCategory() { }

    public IslamTopic AddTopic(string title, string description, int order)
    {
        var topicId = $"{Id}_{Guid.NewGuid():N}";
        topicId = topicId[..(Id.Length + 9)];
        var topic = IslamTopic.Create(topicId, Id, title, description, order);
        Topics.Add(topic);
        return topic;
    }

    public IslamTopic UpdateTopic(string topicId, string title, string description, int order)
    {
        var topic = Topics.FirstOrDefault(item => item.Id == topicId)
            ?? throw new KeyNotFoundException($"Topic not found: {topicId}");
        topic.UpdateDetails(title, description, order);
        return topic;
    }

    public void RemoveTopic(string topicId)
    {
        var topic = Topics.FirstOrDefault(item => item.Id == topicId)
            ?? throw new KeyNotFoundException($"Topic not found: {topicId}");
        Topics.Remove(topic);
    }
}
