namespace PersonalHub.Domain.Goals;

public class Goal
{
    private Goal() { }

    public Guid Id { get; private set; } = Guid.NewGuid();
    public string UserId { get; private set; } = string.Empty;
    public string ModuleKey { get; private set; } = string.Empty;
    public string ModuleName { get; private set; } = string.Empty;
    public string Title { get; private set; } = string.Empty;
    public string PeriodType { get; private set; } = GoalPeriods.Weekly;
    public int TargetMinutes { get; private set; }
    public DateTime CreatedAt { get; private set; } = DateTime.UtcNow;

    public static Goal Create(string userId, string moduleKey, string moduleName, string title, string periodType, int targetMinutes)
    {
        if (string.IsNullOrWhiteSpace(userId))
            throw new ArgumentException("A goal must belong to a user.", nameof(userId));
        if (string.IsNullOrWhiteSpace(moduleKey))
            throw new ArgumentException("A goal must belong to a module.", nameof(moduleKey));

        var goal = new Goal { UserId = userId, ModuleKey = moduleKey, ModuleName = moduleName };
        goal.Update(title, periodType, targetMinutes);
        return goal;
    }

    public void Update(string title, string periodType, int targetMinutes)
    {
        if (string.IsNullOrWhiteSpace(title))
            throw new ArgumentException("A goal title is required.", nameof(title));
        if (periodType is not (GoalPeriods.Weekly or GoalPeriods.Monthly))
            throw new ArgumentException("Goal period must be weekly or monthly.", nameof(periodType));
        if (targetMinutes <= 0)
            throw new ArgumentOutOfRangeException(nameof(targetMinutes), "Goal target must be greater than zero.");

        Title = title.Trim();
        PeriodType = periodType;
        TargetMinutes = targetMinutes;
    }
}
