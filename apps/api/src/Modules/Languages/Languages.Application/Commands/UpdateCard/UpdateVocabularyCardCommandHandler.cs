using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Domain.Abstractions;
using PersonalHub.Domain.Language;
using PersonalHub.Modules.Languages.Application.Abstractions;
using PersonalHub.Modules.Languages.Application.Contracts;
using PersonalHub.Modules.Languages.Application.Mapping;

namespace PersonalHub.Modules.Languages.Application.Commands.UpdateCard;

internal sealed class UpdateVocabularyCardCommandHandler(
    IVocabularyCardRepository repository,
    ILanguagesUnitOfWork unitOfWork,
    TimeProvider timeProvider) : ICommandHandler<UpdateVocabularyCardCommand, VocabularyCardDto>
{
    public async Task<VocabularyCardDto> HandleAsync(
        UpdateVocabularyCardCommand command,
        CancellationToken cancellationToken = default)
    {
        var card = await repository.GetTrackedByIdAsync(
            command.UserId,
            new VocabularyCardId(command.CardId),
            cancellationToken)
            ?? throw new UseCaseException(LanguagesErrors.VocabularyCardNotFound);

        card.UpdateContent(command.Word, command.Meaning, command.ExampleSentence, command.Phonetic);

        await unitOfWork.SaveChangesAsync(cancellationToken);
        return VocabularyCardDtoFactory.Create(card, timeProvider.GetUtcNow().UtcDateTime);
    }
}
