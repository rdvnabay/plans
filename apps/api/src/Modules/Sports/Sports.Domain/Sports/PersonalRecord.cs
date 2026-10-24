namespace PersonalHub.Domain.Sports;

public class PersonalRecord
{
    /// <summary>Unit of the longest-distance record kept per branch.</summary>
    public const string DistanceUnit = "km";

    public Guid Id { get; set; } = Guid.NewGuid();
    public string UserId { get; set; } = string.Empty;
    public string Branch { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty; // En Uzun Koşu, En Yüksek Süre
    public double Value { get; set; }
    public string Unit { get; set; } = string.Empty;  // km, dk, kg
    public DateTime AchievedAt { get; set; } = DateTime.UtcNow;

    /// <summary>The first longest-distance record of a branch.</summary>
    public static PersonalRecord ForDistance(string userId, string branch, double distanceKm, DateTime achievedAt) => new()
    {
        UserId = userId,
        Branch = branch,
        Title = $"En Uzun {branch} Mesafesi",
        Value = distanceKm,
        Unit = DistanceUnit,
        AchievedAt = achievedAt
    };

    /// <summary>Keeps the higher value; a value that does not beat the record changes nothing.</summary>
    public void KeepBest(double value, DateTime achievedAt)
    {
        if (value <= Value)
            return;

        Value = value;
        AchievedAt = achievedAt;
    }
}
