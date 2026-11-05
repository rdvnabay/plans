namespace PersonalHub.Domain.Tech;

public sealed class TechResourceProgress
{
    private TechResourceProgress() { }

    public Guid Id { get; private set; }
    public string UserId { get; private set; } = string.Empty;
    public Guid ResourceId { get; private set; }
    public bool IsCompleted { get; private set; }
    public DateTime UpdatedAt { get; private set; }

    public static TechResourceProgress Create(Guid id, string userId, Guid resourceId, DateTime updatedAt)
    {
        if (id == Guid.Empty)
            throw new ArgumentException("A resource progress record must have an identity.", nameof(id));
        ArgumentException.ThrowIfNullOrWhiteSpace(userId);

        if (resourceId == Guid.Empty)
            throw new ArgumentException("A resource is required.", nameof(resourceId));

        return new TechResourceProgress
        {
            Id = id,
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
