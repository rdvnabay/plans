namespace PersonalHub.Domain.Entities;

public class IslamTopic
{
    public string Id { get; set; } = string.Empty;
    public string CategoryId { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public int Order { get; set; }
}

public class IslamCategory
{
    public string Id { get; set; } = string.Empty; // quran, fiqh, aqidah, sirah, ahlak, hadith
    public string Name { get; set; } = string.Empty;
    public string Icon { get; set; } = string.Empty;
    public string Color { get; set; } = string.Empty;
    public List<IslamTopic> Topics { get; set; } = new();
}

public class IslamStudyNote
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string UserId { get; set; } = string.Empty;
    public string TopicId { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string Content { get; set; } = string.Empty; // Markdown
    public string? ReferenceSource { get; set; }        // Kitap, ayet, hadis no
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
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
