using PersonalHub.BuildingBlocks.Application;

namespace PersonalHub.Modules.Languages.Application.Commands.DeleteProfile;

public sealed record DeleteLanguageProfileCommand(
    string UserId,
    string LanguageCode) : ICommand;
