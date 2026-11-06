namespace PersonalHub.Modules.Languages.Api.Endpoints;

public sealed record CreateLanguageProfileRequest(
    string LanguageCode,
    string LanguageName,
    string CurrentLevel,
    string? Flag);
