namespace PersonalHub.Modules.Languages.Application.Commands.UpdateProfile;

public sealed record UpdateLanguageProfileCommand(string UserId, string LanguageCode, string CurrentLevel);
