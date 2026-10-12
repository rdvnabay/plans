using PersonalHub.Application.Modules.Language.Contracts;

namespace PersonalHub.Application.Modules.Language.UpdateCard;

public sealed record UpdateVocabularyCardCommand(string UserId, Guid CardId, UpdateVocabularyCardRequest Request);
