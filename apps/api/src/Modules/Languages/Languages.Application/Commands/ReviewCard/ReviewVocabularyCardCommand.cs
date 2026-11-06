using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Domain.Language;
using PersonalHub.Modules.Languages.Application.Contracts;

namespace PersonalHub.Modules.Languages.Application.Commands.ReviewCard;

public sealed record ReviewVocabularyCardCommand(
    string UserId,
    Guid CardId,
    ReviewResult Result) : ICommand<VocabularyCardDto>;
