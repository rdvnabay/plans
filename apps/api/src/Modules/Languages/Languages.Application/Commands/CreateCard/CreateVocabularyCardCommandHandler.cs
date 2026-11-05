using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Domain.Language;
using PersonalHub.Modules.Languages.Application.Abstractions;
using PersonalHub.Modules.Languages.Application.Contracts;
using PersonalHub.Modules.Languages.Application.Mapping;

namespace PersonalHub.Modules.Languages.Application.Commands.CreateCard;

public sealed class CreateVocabularyCardCommandHandler(
    ILanguageRepository repository,
    IUnitOfWork unitOfWork,
    TimeProvider timeProvider)
{
    public async Task<VocabularyCardDto> HandleAsync(
        CreateVocabularyCardCommand command,
        CancellationToken cancellationToken = default)
    {
        var now = timeProvider.GetUtcNow().UtcDateTime;
        var card = VocabularyCard.Create(
            Guid.CreateVersion7(),
            command.UserId,
            command.LanguageCode,
            command.Word,
            command.Meaning,
            command.ExampleSentence,
            command.Phonetic,
            now);

        repository.AddCard(card);
        await unitOfWork.SaveChangesAsync(cancellationToken);
        return VocabularyCardDtoFactory.Create(card, now);
    }
}
