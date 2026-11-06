using PersonalHub.BuildingBlocks.Domain;

namespace PersonalHub.Domain.Health;

internal sealed class HealthSettings : AggregateRoot<HealthSettingsId>
{
    private HealthSettings()
    {
    }

    public string UserId { get; private set; } = string.Empty;

    public const int DefaultStepGoal = 8000;
    public const int MinStepGoal = 500;
    public const int MaxStepGoal = 100_000;

    public int StepGoal { get; private set; } = DefaultStepGoal;

    public static HealthSettings Create(
        HealthSettingsId id,
        string userId,
        int stepGoal)
    {
        if (id.Value == Guid.Empty)
        {
            throw new ArgumentException(
                "Health settings must have an identity.",
                nameof(id));
        }

        if (string.IsNullOrWhiteSpace(userId))
        {
            throw new HealthDomainRuleViolationException("Health settings must belong to a user.");
        }

        return new HealthSettings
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
