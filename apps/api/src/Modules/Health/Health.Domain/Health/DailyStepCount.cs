namespace PersonalHub.Domain.Health;

public sealed class DailyStepCount
{
    private DailyStepCount() { }

    public Guid Id { get; private set; }
    public string UserId { get; private set; } = string.Empty;
    public DateOnly Date { get; private set; }
    public int Steps { get; private set; }

    public static DailyStepCount Record(Guid id, string userId, DateOnly date, int steps)
    {
        if (id == Guid.Empty)
            throw new ArgumentException("A daily step record must have an identity.", nameof(id));

        if (string.IsNullOrWhiteSpace(userId))
            throw new ArgumentException("Kullanıcı zorunludur.", nameof(userId));

        if (steps < 0 || steps > 200_000)
            throw new ArgumentOutOfRangeException(nameof(steps));

        return new DailyStepCount
        {
            Id = id,
            UserId = userId,
            Date = date,
            Steps = steps
        };
    }

    public void Update(int steps)
    {
        if (steps < 0 || steps > 200_000)
            throw new ArgumentOutOfRangeException(nameof(steps));

        Steps = steps;
    }
}
