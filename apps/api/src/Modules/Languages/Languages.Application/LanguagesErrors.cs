using PersonalHub.BuildingBlocks.Application;

namespace PersonalHub.Modules.Languages.Application;

/// <summary>Languages modülünün kararlı hata kodları.</summary>
public static class LanguagesErrors
{
    public static readonly Error VocabularyCardNotFound =
        new("Languages.VocabularyCard.NotFound", "The vocabulary card was not found.", ErrorType.NotFound);

    public static readonly Error LanguageProfileNotFound =
        new("Languages.LanguageProfile.NotFound", "The language profile was not found.", ErrorType.NotFound);
}
