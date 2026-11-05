namespace PersonalHub.Domain.Health;

public sealed class HealthSettings
{
    private HealthSettings() { }

    public Guid Id { get; private set; }
    public string UserId { get; private set; } = string.Empty;

    public const int DefaultStepGoal = 8000;
    public const int MinStepGoal = 500;
    public const int MaxStepGoal = 100_000;

    public int StepGoal { get; private set; } = DefaultStepGoal;

    public static HealthSettings Create(Guid id, string userId, int stepGoal)
    {
        if (id == Guid.Empty)
            throw new ArgumentException("Health settings must have an identity.", nameof(id));

        if (string.IsNullOrWhiteSpace(userId))
            throw new HealthDomainRuleViolationException("Health settings must belong to a user.");

        return new()
        {
            Id = id,
            UserId = userId,
            StepGoal = Validate(stepGoal)
        };
    }

    public void UpdateStepGoal(int stepGoal) => StepGoal = Validate(stepGoal);

    private static int Validate(int value) => value is >= MinStepGoal and <= MaxStepGoal
        ? value
        : throw new HealthDomainRuleViolationException("The step goal is outside the allowed range.");
}
