using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Domain.Language.Abstractions;
using PersonalHub.Modules.Languages.Application.Contracts;
using PersonalHub.Modules.Languages.Application.Mapping;

namespace PersonalHub.Modules.Languages.Application.Commands.ReviewCard;

public sealed class ReviewVocabularyCardCommandHandler
{
    private readonly IVocabularyCardRepository _repository;
    private readonly IUnitOfWork _unitOfWork;
    private readonly TimeProvider _timeProvider;

    internal ReviewVocabularyCardCommandHandler(
        IVocabularyCardRepository repository,
        IUnitOfWork unitOfWork,
        TimeProvider timeProvider)
    {
        _repository = repository;
        _unitOfWork = unitOfWork;
        _timeProvider = timeProvider;
    }

    public async Task<VocabularyCardDto> HandleAsync(
        ReviewVocabularyCardCommand command,
        CancellationToken cancellationToken = default)
    {
        var card = await _repository.GetTrackedByIdAsync(command.UserId, command.CardId, cancellationToken)
            ?? throw new UseCaseException(LanguagesErrors.VocabularyCardNotFound);

        var reviewedAt = _timeProvider.GetUtcNow().UtcDateTime;
        card.Review(command.Result, reviewedAt);

        await _unitOfWork.SaveChangesAsync(cancellationToken);
        return VocabularyCardDtoFactory.Create(card, reviewedAt);
    }
}
