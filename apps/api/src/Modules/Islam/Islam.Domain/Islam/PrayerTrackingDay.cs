namespace PersonalHub.Domain.Islam;

public sealed class PrayerTrackingDay
{
    private PrayerTrackingDay() { }

    public Guid Id { get; private set; }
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
    public DateTime UpdatedAt { get; private set; }

    public static PrayerTrackingDay Create(Guid id, string userId, DateOnly date, DateTime updatedAt)
    {
        if (id == Guid.Empty)
            throw new ArgumentException("A prayer tracking ID is required.", nameof(id));
        if (string.IsNullOrWhiteSpace(userId))
            throw new ArgumentException("Prayer tracking must belong to a user.", nameof(userId));
        if (date == default)
            throw new ArgumentOutOfRangeException(nameof(date));

        return new PrayerTrackingDay
        {
            Id = id,
            UserId = userId.Trim(),
            Date = date,
            UpdatedAt = updatedAt
        };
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
