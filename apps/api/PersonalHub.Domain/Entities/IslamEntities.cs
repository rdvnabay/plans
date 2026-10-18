namespace PersonalHub.Domain.Entities;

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

public class IslamStudyNote
{
    public Guid Id { get; private set; } = Guid.NewGuid();
    public string UserId { get; private set; } = string.Empty;
    public string TopicId { get; private set; } = string.Empty;
    public string Title { get; private set; } = string.Empty;
    public string Content { get; private set; } = string.Empty;
    public string? ReferenceSource { get; private set; }
    public DateTime CreatedAt { get; private set; }

    private IslamStudyNote() { }

    public static IslamStudyNote Create(
        string userId,
        string topicId,
        string title,
        string content,
        string? referenceSource,
        DateTime createdAt)
    {
        if (string.IsNullOrWhiteSpace(userId))
            throw new ArgumentException("A note must belong to a user.", nameof(userId));
        if (string.IsNullOrWhiteSpace(topicId))
            throw new ArgumentException("A topic is required for a note.", nameof(topicId));
        if (string.IsNullOrWhiteSpace(title))
            throw new ArgumentException("A note title is required.", nameof(title));
        if (string.IsNullOrWhiteSpace(content))
            throw new ArgumentException("Note content is required.", nameof(content));

        return new IslamStudyNote
        {
            UserId = userId,
            TopicId = topicId,
            Title = title.Trim(),
            Content = content.Trim(),
            ReferenceSource = string.IsNullOrWhiteSpace(referenceSource) ? null : referenceSource.Trim(),
            CreatedAt = createdAt
        };
    }
}

public sealed class PrayerTrackingDay
{
    public Guid Id { get; private set; } = Guid.NewGuid();
    public string UserId { get; private set; } = string.Empty;
    public DateOnly Date { get; private set; }
    public bool FajrSunnahBefore { get; private set; }
    public bool FajrFard { get; private set; }
    public bool DhuhrSunnahBefore { get; private set; }
    public bool DhuhrSunnahAfter { get; private set; }
    public bool DhuhrFard { get; private set; }
    public bool AsrSunnahBefore { get; private set; }
    public bool AsrFard { get; private set; }
    public bool MaghribSunnahAfter { get; private set; }
    public bool MaghribFard { get; private set; }
    public bool IshaSunnahBefore { get; private set; }
    public bool IshaSunnahAfter { get; private set; }
    public bool IshaWitr { get; private set; }
    public bool IshaFard { get; private set; }
    public DateTime UpdatedAt { get; private set; } = DateTime.UtcNow;

    private PrayerTrackingDay() { }

    public static PrayerTrackingDay Create(string userId, DateOnly date)
    {
        if (string.IsNullOrWhiteSpace(userId))
            throw new ArgumentException("Prayer tracking must belong to a user.", nameof(userId));
        if (date == default)
            throw new ArgumentOutOfRangeException(nameof(date));

        return new PrayerTrackingDay { UserId = userId, Date = date };
    }

    public void Update(
        bool fajrSunnahBefore, bool fajrFard,
        bool dhuhrSunnahBefore, bool dhuhrFard, bool dhuhrSunnahAfter,
        bool asrSunnahBefore, bool asrFard,
        bool maghribFard, bool maghribSunnahAfter,
        bool ishaSunnahBefore, bool ishaFard, bool ishaSunnahAfter, bool ishaWitr,
        DateTime updatedAt)
    {
        FajrSunnahBefore = fajrSunnahBefore;
        FajrFard = fajrFard;
        DhuhrSunnahBefore = dhuhrSunnahBefore;
        DhuhrFard = dhuhrFard;
        DhuhrSunnahAfter = dhuhrSunnahAfter;
        AsrSunnahBefore = asrSunnahBefore;
        AsrFard = asrFard;
        MaghribFard = maghribFard;
        MaghribSunnahAfter = maghribSunnahAfter;
        IshaSunnahBefore = ishaSunnahBefore;
        IshaFard = ishaFard;
        IshaSunnahAfter = ishaSunnahAfter;
        IshaWitr = ishaWitr;
        UpdatedAt = updatedAt;
    }
}
