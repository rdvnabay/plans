using PersonalHub.Application.Modules.Language.Contracts;

namespace PersonalHub.Application.Modules.Language.ReviewCard;

public sealed class ReviewVocabularyCardCommandHandler(
    ILanguageRepository repository,
    TimeProvider timeProvider)
{
    public async Task<VocabularyCardDto> HandleAsync(
        ReviewVocabularyCardCommand command,
        CancellationToken cancellationToken = default)
    {
        var card = await repository.GetOwnedCardAsync(command.UserId, command.CardId, cancellationToken)
            ?? throw new KeyNotFoundException($"Card not found: {command.CardId}");
        var reviewedAt = timeProvider.GetUtcNow().UtcDateTime;
        card.Review(command.Result, reviewedAt);

        await repository.SaveChangesAsync(cancellationToken);
        return VocabularyCardDtoFactory.Create(card, reviewedAt);
    }
}
