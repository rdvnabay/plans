using PersonalHub.BuildingBlocks.Domain;

namespace PersonalHub.Domain.Sports;

internal sealed class SportSession : AggregateRoot<SportSessionId>
{
    private SportSession()
    {
    }

    public string UserId { get; private set; } = string.Empty;

    public string Branch { get; private set; } = string.Empty;

    public int DurationMinutes { get; private set; }

    public double? DistanceKm { get; private set; }

    public int? CaloriesBurned { get; private set; }

    public string? Notes { get; private set; }

    public DateTime SessionDate { get; private set; }

    public DateTime CreatedAt { get; private set; }

    /// <summary>Bu seansın karşıladığı günlük plan bloğu; yoksa plansız kayıttır.</summary>
    public Guid? PlanBlockId { get; private set; }

    public static SportSession Record(
        SportSessionId id,
        string userId,
        string branch,
        int durationMinutes,
        double? distanceKm,
        int? caloriesBurned,
        string? notes,
        DateTime sessionDate,
        DateTime createdAt,
        Guid? planBlockId = null)
    {
        if (id.Value == Guid.Empty)
        {
            throw new ArgumentException(
                "A sport session ID is required.",
                nameof(id));
        }

        if (string.IsNullOrWhiteSpace(userId))
        {
            throw new ArgumentException(
                "A sport session must belong to a user.",
                nameof(userId));
        }

        var session = new SportSession
        {
            Id = id,
            UserId = userId,
            PlanBlockId = planBlockId,
            CreatedAt = createdAt
        };

        session.UpdateDetails(
            branch,
            durationMinutes,
            distanceKm,
            caloriesBurned,
            notes,
            sessionDate);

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
        {
            throw new ArgumentException(
                "A sport branch is required.",
                nameof(branch));
        }

        if (durationMinutes <= 0)
        {
            throw new ArgumentOutOfRangeException(
                nameof(durationMinutes),
                "Duration must be greater than zero.");
        }

        if (distanceKm.HasValue && distanceKm.Value < 0)
        {
            throw new ArgumentOutOfRangeException(
                nameof(distanceKm),
                "Distance cannot be negative.");
        }

        if (caloriesBurned.HasValue && caloriesBurned.Value < 0)
        {
            throw new ArgumentOutOfRangeException(
                nameof(caloriesBurned),
                "Calories cannot be negative.");
        }

        Branch = branch.Trim();
        DurationMinutes = durationMinutes;
        DistanceKm = distanceKm;
        CaloriesBurned = caloriesBurned;
        Notes = string.IsNullOrWhiteSpace(notes) ? null : notes.Trim();
        SessionDate = sessionDate;
    }
}
