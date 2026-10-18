namespace PersonalHub.Domain.Entities;

public sealed class DailyStepCount
{
    private DailyStepCount() { }
    public Guid Id { get; private set; } = Guid.NewGuid();
    public string UserId { get; private set; } = string.Empty;
    public DateOnly Date { get; private set; }
    public int Steps { get; private set; }
    public static DailyStepCount Record(string userId, DateOnly date, int steps)
    {
        if (string.IsNullOrWhiteSpace(userId)) throw new ArgumentException("Kullanıcı zorunludur.", nameof(userId));
        if (steps < 0 || steps > 200_000) throw new ArgumentOutOfRangeException(nameof(steps));
        return new DailyStepCount { UserId = userId, Date = date, Steps = steps };
    }
    public void Update(int steps)
    {
        if (steps < 0 || steps > 200_000) throw new ArgumentOutOfRangeException(nameof(steps));
        Steps = steps;
    }
}

public sealed class WeightMeasurement
{
    private WeightMeasurement() { }
    public Guid Id { get; private set; } = Guid.NewGuid();
    public string UserId { get; private set; } = string.Empty;
    public DateTime MeasuredAt { get; private set; }
    public decimal WeightKg { get; private set; }
    public string? Note { get; private set; }
    public static WeightMeasurement Record(string userId, DateTime measuredAt, decimal weightKg, string? note)
    {
        if (string.IsNullOrWhiteSpace(userId)) throw new ArgumentException("Kullanıcı zorunludur.", nameof(userId));
        if (weightKg is < 20 or > 500) throw new ArgumentOutOfRangeException(nameof(weightKg));
        return new WeightMeasurement { UserId = userId, MeasuredAt = measuredAt, WeightKg = weightKg, Note = string.IsNullOrWhiteSpace(note) ? null : note.Trim() };
    }
}

public sealed class HealthSettings
{
    private HealthSettings() { }
    public Guid Id { get; private set; } = Guid.NewGuid();
    public string UserId { get; private set; } = string.Empty;
    public const int DefaultStepGoal = 8000;

    public int StepGoal { get; private set; } = DefaultStepGoal;
    public static HealthSettings Create(string userId, int stepGoal) => new() { UserId = userId, StepGoal = Validate(stepGoal) };
    public void UpdateStepGoal(int stepGoal) => StepGoal = Validate(stepGoal);
    private static int Validate(int value) => value is >= 500 and <= 100000 ? value : throw new ArgumentOutOfRangeException(nameof(value));
}
