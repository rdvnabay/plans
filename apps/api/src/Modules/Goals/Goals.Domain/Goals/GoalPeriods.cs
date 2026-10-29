namespace PersonalHub.Domain.Goals;

/// <summary>Goal period values, stored as-is in the database and returned by the API.</summary>
public static class GoalPeriods
{
    public const string Weekly = "weekly";
    public const string Monthly = "monthly";

    public static IReadOnlyList<string> All { get; } = [Weekly, Monthly];
}
