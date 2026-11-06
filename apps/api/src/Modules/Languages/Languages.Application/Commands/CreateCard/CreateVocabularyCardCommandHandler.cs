using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Domain.Abstractions;
using PersonalHub.Domain.Language;
using PersonalHub.Modules.Languages.Application.Abstractions;
using PersonalHub.Modules.Languages.Application.Contracts;
using PersonalHub.Modules.Languages.Application.Mapping;

namespace PersonalHub.Modules.Languages.Application.Commands.CreateCard;

internal sealed class CreateVocabularyCardCommandHandler(
    IVocabularyCardRepository repository,
    ILanguagesUnitOfWork unitOfWork,
    TimeProvider timeProvider) : ICommandHandler<CreateVocabularyCardCommand, VocabularyCardDto>
{
    public async Task<VocabularyCardDto> HandleAsync(
        CreateVocabularyCardCommand command,
        CancellationToken cancellationToken = default)
    {
        var now = timeProvider.GetUtcNow().UtcDateTime;
        var card = VocabularyCard.Create(
            VocabularyCardId.New(),
            command.UserId,
            command.LanguageCode,
            command.Word,
            command.Meaning,
            command.ExampleSentence,
            command.Phonetic,
            now);

        repository.Add(card);
        await unitOfWork.SaveChangesAsync(cancellationToken);
        return VocabularyCardDtoFactory.Create(card, now);
    }
}
