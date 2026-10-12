using PersonalHub.Domain.Enums;

namespace PersonalHub.Application.Modules.Language.ReviewCard;

public sealed record ReviewVocabularyCardCommand(string UserId, Guid CardId, ReviewResult Result);
