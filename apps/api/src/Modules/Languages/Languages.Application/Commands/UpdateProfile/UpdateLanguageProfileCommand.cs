using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Languages.Application.Contracts;

namespace PersonalHub.Modules.Languages.Application.Commands.UpdateProfile;

public sealed record UpdateLanguageProfileCommand(
    string UserId,
    string LanguageCode,
    string CurrentLevel) : ICommand<UpdatedLanguageProfileDto>;
