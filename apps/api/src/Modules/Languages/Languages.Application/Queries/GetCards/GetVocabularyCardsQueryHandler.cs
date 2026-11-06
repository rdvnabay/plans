using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Languages.Application.Abstractions;
using PersonalHub.Modules.Languages.Application.Contracts;
using PersonalHub.Modules.Languages.Application.Mapping;

namespace PersonalHub.Modules.Languages.Application.Queries.GetCards;

internal sealed class GetVocabularyCardsQueryHandler(
    ILanguageRepository repository,
    TimeProvider timeProvider) : IQueryHandler<GetVocabularyCardsQuery, IReadOnlyList<VocabularyCardDto>>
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
