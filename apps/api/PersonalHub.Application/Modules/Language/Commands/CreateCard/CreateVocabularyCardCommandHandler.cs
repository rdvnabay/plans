using PersonalHub.Application.Abstractions;
using PersonalHub.Application.Modules.Language.Abstractions;
using PersonalHub.Application.Modules.Language.Contracts;
using PersonalHub.Application.Modules.Language.Mapping;
using PersonalHub.Domain.Language;

namespace PersonalHub.Application.Modules.Language.Commands.CreateCard;

public sealed class CreateVocabularyCardCommandHandler(
    ILanguageRepository repository,
    IUnitOfWork unitOfWork,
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

        repository.AddCard(card);
        await unitOfWork.SaveChangesAsync(cancellationToken);
        return VocabularyCardDtoFactory.Create(card, now);
    }
}
