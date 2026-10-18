namespace PersonalHub.Domain.Health;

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
