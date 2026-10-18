using PersonalHub.Application.Modules.Language.Abstractions;
using PersonalHub.Application.Modules.Language.Contracts;
using PersonalHub.Application.Modules.Language.Mapping;

namespace PersonalHub.Application.Modules.Language.Queries.GetCards;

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
