using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Domain.Abstractions;
using PersonalHub.Domain.Language;
using PersonalHub.Modules.Languages.Application.Contracts;
using PersonalHub.Modules.Languages.Application.Mapping;

namespace PersonalHub.Modules.Languages.Application.Commands.CreateCard;

internal sealed class CreateVocabularyCardCommandHandler : ICommandHandler<CreateVocabularyCardCommand, VocabularyCardDto>
{
    private readonly IVocabularyCardRepository _repository;
    private readonly IUnitOfWork _unitOfWork;
    private readonly TimeProvider _timeProvider;

    public CreateVocabularyCardCommandHandler(
        IVocabularyCardRepository repository,
        IUnitOfWork unitOfWork,
        TimeProvider timeProvider)
    {
        _repository = repository;
        _unitOfWork = unitOfWork;
        _timeProvider = timeProvider;
    }

    public async Task<VocabularyCardDto> HandleAsync(
        CreateVocabularyCardCommand command,
        CancellationToken cancellationToken = default)
    {
        var now = _timeProvider.GetUtcNow().UtcDateTime;
        var card = VocabularyCard.Create(
            Guid.CreateVersion7(),
            command.UserId,
            command.LanguageCode,
            command.Word,
            command.Meaning,
            command.ExampleSentence,
            command.Phonetic,
            now);

        _repository.Add(card);
        await _unitOfWork.SaveChangesAsync(cancellationToken);
        return VocabularyCardDtoFactory.Create(card, now);
    }
}
