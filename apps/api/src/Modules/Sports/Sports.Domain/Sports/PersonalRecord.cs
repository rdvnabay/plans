namespace PersonalHub.Domain.Sports;

public sealed class PersonalRecord
{
    /// <summary>Unit of the longest-distance record kept per branch.</summary>
    public const string DistanceUnit = "km";

    private PersonalRecord()
    {
    }

    public Guid Id { get; private set; }
    public string UserId { get; private set; } = string.Empty;
    public string Branch { get; private set; } = string.Empty;
    public string Title { get; private set; } = string.Empty;
    public double Value { get; private set; }
    public string Unit { get; private set; } = string.Empty;
    public DateTime AchievedAt { get; private set; }

    public static PersonalRecord Create(
        Guid id,
        string userId,
        string branch,
        string title,
        double value,
        string unit,
        DateTime achievedAt)
    {
        if (id == Guid.Empty)
            throw new ArgumentException("Personal record ID is required.", nameof(id));
        ArgumentException.ThrowIfNullOrWhiteSpace(userId);
        ArgumentException.ThrowIfNullOrWhiteSpace(branch);
        ArgumentException.ThrowIfNullOrWhiteSpace(title);
        ArgumentException.ThrowIfNullOrWhiteSpace(unit);
        if (!double.IsFinite(value) || value <= 0)
            throw new ArgumentOutOfRangeException(nameof(value), "Record value must be a positive finite value.");

        return new PersonalRecord
        {
            Id = id,
            UserId = userId,
            Branch = branch.Trim(),
            Title = title.Trim(),
            Value = value,
            Unit = unit.Trim(),
            AchievedAt = achievedAt
        };
    }

    /// <summary>The first longest-distance record of a branch.</summary>
    public static PersonalRecord ForDistance(
        Guid id,
        string userId,
        string branch,
        double distanceKm,
        DateTime achievedAt)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(branch);

        var normalizedBranch = branch.Trim();

        return Create(
            id,
            userId,
            normalizedBranch,
            $"En Uzun {normalizedBranch} Mesafesi",
            distanceKm,
            DistanceUnit,
            achievedAt);
    }

    /// <summary>Keeps the higher value; a value that does not beat the record changes nothing.</summary>
    public void KeepBest(double value, DateTime achievedAt)
    {
        if (!double.IsFinite(value) || value <= 0)
            throw new ArgumentOutOfRangeException(nameof(value), "Record value must be a positive finite value.");

        if (value <= Value)
            return;

        Value = value;
        AchievedAt = achievedAt;
    }
}
