namespace PersonalHub.Modules.Languages.Application.Commands.CreateProfile;

public sealed record CreateLanguageProfileCommand(
    string UserId,
    string LanguageCode,
    string LanguageName,
    string CurrentLevel,
    string? Flag);
