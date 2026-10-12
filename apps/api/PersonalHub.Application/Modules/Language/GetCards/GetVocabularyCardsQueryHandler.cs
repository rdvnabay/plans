using PersonalHub.Application.Modules.Language.Contracts;

namespace PersonalHub.Application.Modules.Language.GetCards;

public sealed class GetVocabularyCardsQueryHandler(
    ILanguageRepository repository,
    TimeProvider timeProvider)
{
    public async Task<IReadOnlyList<VocabularyCardDto>> HandleAsync(
        GetVocabularyCardsQuery query,
        CancellationToken cancellationToken = default)
    {
        var cards = await repository.GetCardsByLanguageAsync(query.UserId, query.LanguageCode, cancellationToken);
        var now = timeProvider.GetUtcNow().UtcDateTime;

        return cards
            .Where(card => !query.DueOnly || card.NextReviewAt <= now)
            .Select(card => VocabularyCardDtoFactory.Create(card, now))
            .ToArray();
    }
}
