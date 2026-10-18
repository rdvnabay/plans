using PersonalHub.Application.Modules.Language.Contracts;

namespace PersonalHub.Application.Modules.Language.Commands.UpdateProfile;

public sealed record UpdateLanguageProfileCommand(string UserId, string LanguageCode, UpdateLanguageProfileRequest Request);
