namespace PersonalHub.Domain.Islam;

public sealed class IslamTopic
{
    public string Id { get; private set; } = string.Empty;
    public string CategoryId { get; private set; } = string.Empty;
    public string Title { get; private set; } = string.Empty;
    public string Description { get; private set; } = string.Empty;
    public int Order { get; private set; }

    private IslamTopic()
    {
    }

    internal static IslamTopic Create(string id, string categoryId, string title, string description, int order)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(id);
        ArgumentException.ThrowIfNullOrWhiteSpace(categoryId);

        var topic = new IslamTopic
        {
            Id = id.Trim(),
            CategoryId = categoryId.Trim()
        };

        topic.UpdateDetails(title, description, order);
        return topic;
    }

    internal void UpdateDetails(string title, string description, int order)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(title);

        if (order < 1)
            throw new ArgumentOutOfRangeException(nameof(order), "Topic order must be positive.");

        Title = title.Trim();
        Description = string.IsNullOrWhiteSpace(description) ? string.Empty : description.Trim();
        Order = order;
    }
}
