using PersonalHub.Domain.Language;

namespace PersonalHub.Application.Modules.Language.Commands.ReviewCard;

public sealed record ReviewVocabularyCardCommand(string UserId, Guid CardId, ReviewResult Result);
