using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Domain.Abstractions;

namespace PersonalHub.Modules.Languages.Application.Commands.DeleteCard;

internal sealed class DeleteVocabularyCardCommandHandler(
    IVocabularyCardRepository repository,
    IUnitOfWork unitOfWork) : ICommandHandler<DeleteVocabularyCardCommand>
{
    public async Task HandleAsync(
        DeleteVocabularyCardCommand command,
        CancellationToken cancellationToken = default)
    {
        var card = await repository.GetTrackedByIdAsync(command.UserId, command.CardId, cancellationToken)
            ?? throw new UseCaseException(LanguagesErrors.VocabularyCardNotFound);

        repository.Remove(card);
        await unitOfWork.SaveChangesAsync(cancellationToken);
    }
}
