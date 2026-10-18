namespace PersonalHub.Domain.Entities;

public class SportSession
{
    private SportSession() { }

    public Guid Id { get; private set; } = Guid.NewGuid();
    public string UserId { get; private set; } = string.Empty;
    public string Branch { get; private set; } = string.Empty;
    public int DurationMinutes { get; private set; }
    public double? DistanceKm { get; private set; }
    public int? CaloriesBurned { get; private set; }
    public string? Notes { get; private set; }
    public DateTime SessionDate { get; private set; } = DateTime.UtcNow;
    public DateTime CreatedAt { get; private set; } = DateTime.UtcNow;
    /// <summary>Bu seansın karşıladığı günlük plan bloğu; yoksa plansız kayıttır.</summary>
    public Guid? PlanBlockId { get; private set; }

    public static SportSession Record(
        string userId,
        string branch,
        int durationMinutes,
        double? distanceKm,
        int? caloriesBurned,
        string? notes,
        DateTime sessionDate,
        Guid? planBlockId = null)
    {
        if (string.IsNullOrWhiteSpace(userId))
            throw new ArgumentException("A sport session must belong to a user.", nameof(userId));

        var session = new SportSession { UserId = userId, PlanBlockId = planBlockId };
        session.UpdateDetails(branch, durationMinutes, distanceKm, caloriesBurned, notes, sessionDate);
        return session;
    }

    public void UpdateDetails(
        string branch,
        int durationMinutes,
        double? distanceKm,
        int? caloriesBurned,
        string? notes,
        DateTime sessionDate)
    {
        if (string.IsNullOrWhiteSpace(branch))
            throw new ArgumentException("A sport branch is required.", nameof(branch));
        if (durationMinutes <= 0)
            throw new ArgumentOutOfRangeException(nameof(durationMinutes), "Duration must be greater than zero.");
        if (distanceKm.HasValue && distanceKm.Value < 0)
            throw new ArgumentOutOfRangeException(nameof(distanceKm), "Distance cannot be negative.");
        if (caloriesBurned.HasValue && caloriesBurned.Value < 0)
            throw new ArgumentOutOfRangeException(nameof(caloriesBurned), "Calories cannot be negative.");

        Branch = branch.Trim();
        DurationMinutes = durationMinutes;
        DistanceKm = distanceKm;
        CaloriesBurned = caloriesBurned;
        Notes = string.IsNullOrWhiteSpace(notes) ? null : notes.Trim();
        SessionDate = sessionDate;
    }
}

public class PersonalRecord
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string UserId { get; set; } = string.Empty;
    public string Branch { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty; // En Uzun Koşu, En Yüksek Süre
    public double Value { get; set; }
    public string Unit { get; set; } = string.Empty;  // km, dk, kg
    public DateTime AchievedAt { get; set; } = DateTime.UtcNow;
}
