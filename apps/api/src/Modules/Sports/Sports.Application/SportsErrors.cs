using PersonalHub.BuildingBlocks.Application;

namespace PersonalHub.Modules.Sports.Application;

/// <summary>Sports modülünün kararlı hata kodları.</summary>
public static class SportsErrors
{
    public static readonly Error SportSessionNotFound =
        new("Sports.SportSession.NotFound", "The sport session was not found.", ErrorType.NotFound);
}
