using PersonalHub.BuildingBlocks.Domain;

namespace PersonalHub.Domain.Islam;

public sealed class IslamTopic : Entity<IslamTopicId>
{
    private IslamTopic()
    {
    }

    private IslamTopic(IslamTopicId id) : base(id)
    {
    }

    public IslamCategoryId CategoryId { get; private set; }
    public string Title { get; private set; } = string.Empty;
    public string Description { get; private set; } = string.Empty;
    public int Order { get; private set; }

    internal static IslamTopic Create(IslamTopicId id, IslamCategoryId categoryId, string title, string description, int order)
    {
        if (id.Value == Guid.Empty)
            throw new ArgumentException("A topic identity is required.", nameof(id));
        if (categoryId.Value == Guid.Empty)
            throw new ArgumentException("A category identity is required.", nameof(categoryId));

        var topic = new IslamTopic(id)
        {
            CategoryId = categoryId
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
