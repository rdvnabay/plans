namespace PersonalHub.Domain.Islam;

public class IslamTopic
{
    public string Id { get; private set; } = string.Empty;
    public string CategoryId { get; private set; } = string.Empty;
    public string Title { get; private set; } = string.Empty;
    public string Description { get; private set; } = string.Empty;
    public int Order { get; private set; }

    private IslamTopic() { }

    internal static IslamTopic Create(string id, string categoryId, string title, string description, int order)
    {
        var topic = new IslamTopic { Id = id, CategoryId = categoryId };
        topic.UpdateDetails(title, description, order);
        return topic;
    }

    internal void UpdateDetails(string title, string description, int order)
    {
        if (string.IsNullOrWhiteSpace(title))
            throw new ArgumentException("A topic title is required.", nameof(title));
        if (order < 1)
            throw new ArgumentOutOfRangeException(nameof(order), "Topic order must be positive.");

        Title = title.Trim();
        Description = string.IsNullOrWhiteSpace(description) ? string.Empty : description.Trim();
        Order = order;
    }
}
