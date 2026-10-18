namespace PersonalHub.Application.Modules.Language.Commands.DeleteCard;

public sealed record DeleteVocabularyCardCommand(string UserId, Guid CardId);
