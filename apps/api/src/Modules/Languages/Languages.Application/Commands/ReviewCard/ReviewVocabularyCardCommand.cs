using PersonalHub.Domain.Language;

namespace PersonalHub.Modules.Languages.Application.Commands.ReviewCard;

public sealed record ReviewVocabularyCardCommand(string UserId, Guid CardId, ReviewResult Result);
