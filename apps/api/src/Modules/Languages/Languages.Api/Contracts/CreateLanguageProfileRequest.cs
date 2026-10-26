namespace PersonalHub.Modules.Languages.Api.Contracts;

public sealed record CreateLanguageProfileRequest(
    string LanguageCode,
    string LanguageName,
    string CurrentLevel,
    string? Flag);
