using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Modules.Languages.Application.Abstractions;
using PersonalHub.Modules.Languages.Application.Contracts;
using PersonalHub.Modules.Languages.Application.Mapping;

namespace PersonalHub.Modules.Languages.Application.Commands.UpdateCard;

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
            ?? throw new UseCaseException(LanguagesErrors.VocabularyCardNotFound);

        card.UpdateContent(command.Word, command.Meaning, command.ExampleSentence, command.Phonetic);

        await unitOfWork.SaveChangesAsync(cancellationToken);
        return VocabularyCardDtoFactory.Create(card, timeProvider.GetUtcNow().UtcDateTime);
    }
}
