using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Domain.Abstractions;
using PersonalHub.Domain.Language;
using PersonalHub.Modules.Languages.Application.Abstractions;
using PersonalHub.Modules.Languages.Application.Contracts;
using PersonalHub.Modules.Languages.Application.Mapping;

namespace PersonalHub.Modules.Languages.Application.Commands.ReviewCard;

internal sealed class ReviewVocabularyCardCommandHandler(
    IVocabularyCardRepository repository,
    ILanguagesUnitOfWork unitOfWork,
    TimeProvider timeProvider) : ICommandHandler<ReviewVocabularyCardCommand, VocabularyCardDto>
{
    public async Task<VocabularyCardDto> HandleAsync(
        ReviewVocabularyCardCommand command,
        CancellationToken cancellationToken = default)
    {
        var card = await repository.GetTrackedByIdAsync(
            command.UserId,
            new VocabularyCardId(command.CardId),
            cancellationToken)
            ?? throw new UseCaseException(LanguagesErrors.VocabularyCardNotFound);

        var reviewedAt = timeProvider.GetUtcNow().UtcDateTime;
        card.Review(command.Result, reviewedAt);

        await unitOfWork.SaveChangesAsync(cancellationToken);
        return VocabularyCardDtoFactory.Create(card, reviewedAt);
    }
}
