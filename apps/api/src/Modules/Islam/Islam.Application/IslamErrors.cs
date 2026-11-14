using PersonalHub.BuildingBlocks.Application;

namespace PersonalHub.Modules.Islam.Application;

/// <summary>Islam modülünün kararlı hata kodları.</summary>
public static class IslamErrors
{
    public static readonly Error QuranReadingProgressNotFound =
        new("Islam.QuranReadingProgress.NotFound", "The Quran reading progress record was not found.", ErrorType.NotFound);
}
