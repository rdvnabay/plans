using PersonalHub.Application.Modules.Language.Contracts;
using PersonalHub.Domain.Entities;

namespace PersonalHub.Application.Modules.Language.CreateCard;

public sealed class CreateVocabularyCardCommandHandler(
    ILanguageRepository repository,
    TimeProvider timeProvider)
{
    public async Task<VocabularyCardDto> HandleAsync(
        CreateVocabularyCardCommand command,
        CancellationToken cancellationToken = default)
    {
        var request = command.Request;
        var now = timeProvider.GetUtcNow().UtcDateTime;
        var card = VocabularyCard.Create(
            command.UserId,
            request.LanguageCode,
            request.Word,
            request.Meaning,
            request.ExampleSentence,
            request.Phonetic,
            now);

        await repository.AddCardAsync(card, cancellationToken);
        return VocabularyCardDtoFactory.Create(card, now);
    }
}
