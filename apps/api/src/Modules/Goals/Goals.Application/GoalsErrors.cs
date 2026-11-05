using PersonalHub.BuildingBlocks.Application;

namespace PersonalHub.Modules.Goals.Application;

/// <summary>Goals modülünün kararlı hata kodları.</summary>
public static class GoalsErrors
{
    public static readonly Error GoalNotFound =
        new("Goals.Goal.NotFound", "The goal was not found.", ErrorType.NotFound);
}
