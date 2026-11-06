using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Domain.Abstractions;
using PersonalHub.Modules.Languages.Application.Contracts;
using PersonalHub.Modules.Languages.Application.Mapping;

namespace PersonalHub.Modules.Languages.Application.Commands.UpdateCard;

internal sealed class UpdateVocabularyCardCommandHandler : ICommandHandler<UpdateVocabularyCardCommand, VocabularyCardDto>
{
    private readonly IVocabularyCardRepository _repository;
    private readonly IUnitOfWork _unitOfWork;
    private readonly TimeProvider _timeProvider;

    public UpdateVocabularyCardCommandHandler(
        IVocabularyCardRepository repository,
        IUnitOfWork unitOfWork,
        TimeProvider timeProvider)
    {
        _repository = repository;
        _unitOfWork = unitOfWork;
        _timeProvider = timeProvider;
    }

    public async Task<VocabularyCardDto> HandleAsync(
        UpdateVocabularyCardCommand command,
        CancellationToken cancellationToken = default)
    {
        var card = await _repository.GetTrackedByIdAsync(command.UserId, command.CardId, cancellationToken)
            ?? throw new UseCaseException(LanguagesErrors.VocabularyCardNotFound);

        card.UpdateContent(command.Word, command.Meaning, command.ExampleSentence, command.Phonetic);

        await _unitOfWork.SaveChangesAsync(cancellationToken);
        return VocabularyCardDtoFactory.Create(card, _timeProvider.GetUtcNow().UtcDateTime);
    }
}
