namespace PersonalHub.Application.Modules.Language.Contracts;

public sealed record CreateLanguageProfileRequest(
    string LanguageCode,
    string LanguageName,
    string CurrentLevel,
    string? Flag);
