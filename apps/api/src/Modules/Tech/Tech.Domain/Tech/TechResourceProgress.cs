using PersonalHub.BuildingBlocks.Domain;

namespace PersonalHub.Domain.Tech;

internal sealed class TechResourceProgress : AggregateRoot<TechResourceProgressId>
{
    private TechResourceProgress() { }

    private TechResourceProgress(TechResourceProgressId id) : base(id) { }

    public string UserId { get; private set; } = string.Empty;
    public TechResourceId ResourceId { get; private set; }
    public bool IsCompleted { get; private set; }
    public DateTime UpdatedAt { get; private set; }

    public static TechResourceProgress Create(TechResourceProgressId id, string userId, TechResourceId resourceId, DateTime updatedAt)
    {
        if (id.Value == Guid.Empty)
            throw new ArgumentException("A resource progress record must have an identity.", nameof(id));
        ArgumentException.ThrowIfNullOrWhiteSpace(userId);

        if (resourceId.Value == Guid.Empty)
            throw new ArgumentException("A resource is required.", nameof(resourceId));

        return new TechResourceProgress(id)
        {
            UserId = userId,
            ResourceId = resourceId,
            UpdatedAt = updatedAt
        };
    }

    public void Toggle(DateTime updatedAt)
    {
        IsCompleted = !IsCompleted;
        UpdatedAt = updatedAt;
    }
}
