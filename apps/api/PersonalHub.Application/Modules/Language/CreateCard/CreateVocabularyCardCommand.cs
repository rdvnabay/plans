using PersonalHub.Application.Modules.Language.Contracts;

namespace PersonalHub.Application.Modules.Language.CreateCard;

public sealed record CreateVocabularyCardCommand(string UserId, CreateVocabularyCardRequest Request);
