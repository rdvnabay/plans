using PersonalHub.Application.Modules.Language.Contracts;

namespace PersonalHub.Application.Modules.Language.UpdateCard;

public sealed class UpdateVocabularyCardCommandHandler(
    ILanguageRepository repository,
    TimeProvider timeProvider)
{
    public async Task<VocabularyCardDto> HandleAsync(
        UpdateVocabularyCardCommand command,
        CancellationToken cancellationToken = default)
    {
        var card = await repository.GetOwnedCardAsync(command.UserId, command.CardId, cancellationToken)
            ?? throw new KeyNotFoundException($"Card not found: {command.CardId}");
        var request = command.Request;
        card.UpdateContent(request.Word, request.Meaning, request.ExampleSentence, request.Phonetic);

        await repository.SaveChangesAsync(cancellationToken);
        return VocabularyCardDtoFactory.Create(card, timeProvider.GetUtcNow().UtcDateTime);
    }
}
