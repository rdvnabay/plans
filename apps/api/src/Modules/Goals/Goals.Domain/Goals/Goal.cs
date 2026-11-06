using PersonalHub.BuildingBlocks.Domain;

namespace PersonalHub.Domain.Goals;

internal sealed class Goal : AggregateRoot<GoalId>
{
    private Goal()
    {
    }

    private Goal(GoalId id)
        : base(id)
    {
    }

    public string UserId { get; private set; } = string.Empty;

    public string ModuleKey { get; private set; } = string.Empty;

    public string ModuleName { get; private set; } = string.Empty;

    public string Title { get; private set; } = string.Empty;

    public string PeriodType { get; private set; } = GoalPeriods.Weekly;

    public int TargetMinutes { get; private set; }

    public DateTime CreatedAt { get; private set; }

    public static Goal Create(
        GoalId id,
        string userId,
        string moduleKey,
        string moduleName,
        string title,
        string periodType,
        int targetMinutes,
        DateTime createdAt)
    {
        if (id.Value == Guid.Empty)
        {
            throw new ArgumentException("A goal ID is required.", nameof(id));
        }

        ArgumentException.ThrowIfNullOrWhiteSpace(userId);
        ArgumentException.ThrowIfNullOrWhiteSpace(moduleKey);

        var goal = new Goal(id)
        {
            UserId = userId.Trim(),
            ModuleKey = moduleKey.Trim(),
            ModuleName = moduleName.Trim(),
            CreatedAt = createdAt
        };

        goal.Update(title, periodType, targetMinutes);
        return goal;
    }

    public void Update(
        string title,
        string periodType,
        int targetMinutes)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(title);

        if (periodType is not (GoalPeriods.Weekly or GoalPeriods.Monthly))
        {
            throw new ArgumentException("Goal period must be weekly or monthly.", nameof(periodType));
        }

        if (targetMinutes <= 0)
        {
            throw new ArgumentOutOfRangeException(nameof(targetMinutes), "Goal target must be greater than zero.");
        }

        Title = title.Trim();
        PeriodType = periodType;
        TargetMinutes = targetMinutes;
    }
}
