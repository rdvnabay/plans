using PersonalHub.Application.Abstractions;
using PersonalHub.Application.Modules.Language.Abstractions;
using PersonalHub.Application.Modules.Language.Contracts;
using PersonalHub.Application.Modules.Language.Mapping;

namespace PersonalHub.Application.Modules.Language.Commands.UpdateCard;

public sealed class UpdateVocabularyCardCommandHandler(
    ILanguageRepository repository,
    IUnitOfWork unitOfWork,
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

        await unitOfWork.SaveChangesAsync(cancellationToken);
        return VocabularyCardDtoFactory.Create(card, timeProvider.GetUtcNow().UtcDateTime);
    }
}
