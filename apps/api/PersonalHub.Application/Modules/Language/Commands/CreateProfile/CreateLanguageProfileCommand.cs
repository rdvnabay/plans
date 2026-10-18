using PersonalHub.Application.Modules.Language.Contracts;

namespace PersonalHub.Application.Modules.Language.Commands.CreateProfile;

public sealed record CreateLanguageProfileCommand(string UserId, CreateLanguageProfileRequest Request);
