using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Languages.Application.Contracts;

namespace PersonalHub.Modules.Languages.Application.Commands.CreateProfile;

public sealed record CreateLanguageProfileCommand(
    string UserId,
    string LanguageCode,
    string LanguageName,
    string CurrentLevel,
    string? Flag) : ICommand<LanguageProfileDto>;
