using PersonalHub.Application.Modules.Language.Contracts;

namespace PersonalHub.Application.Modules.Language.CreateProfile;

public sealed record CreateLanguageProfileCommand(string UserId, CreateLanguageProfileRequest Request);
