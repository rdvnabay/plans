using PersonalHub.BuildingBlocks.Application;

namespace PersonalHub.Modules.Languages.Application.Commands.DeleteCard;

public sealed record DeleteVocabularyCardCommand(
    string UserId,
    Guid CardId) : ICommand;
