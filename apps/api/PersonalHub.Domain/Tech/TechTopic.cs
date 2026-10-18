using PersonalHub.Domain.Exceptions;

namespace PersonalHub.Domain.Tech;

public class TechTopic
{
    public string Id { get; set; } = string.Empty;
    public string PhaseId { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string Tag { get; set; } = "dev"; // dev, ai, math
    public int Order { get; set; }
    public List<TechResource> Resources { get; set; } = new();

    public void Revise(string title, string tag, int order)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(title);
        if (order < 1) throw new ArgumentOutOfRangeException(nameof(order));
        Title = title.Trim();
        Tag = string.IsNullOrWhiteSpace(tag) ? "dev" : tag.Trim();
        Order = order;
    }

    public void AddResource(TechResource resource)
    {
        ArgumentNullException.ThrowIfNull(resource);
        if (resource.TopicId != Id) throw new InvalidOperationException("Resource must belong to this topic.");
        if (Resources.Any(existing => existing.Id == resource.Id))
            throw new DuplicateEntityException($"Resource already exists: {resource.Id}");
        Resources.Add(resource);
    }

}
