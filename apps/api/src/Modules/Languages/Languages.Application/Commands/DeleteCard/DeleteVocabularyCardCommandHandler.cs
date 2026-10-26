using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Languages.Application.Abstractions;

namespace PersonalHub.Modules.Languages.Application.Commands.DeleteCard;

public sealed class DeleteVocabularyCardCommandHandler(ILanguageRepository repository, IUnitOfWork unitOfWork)
{
    public async Task HandleAsync(
        DeleteVocabularyCardCommand command,
        CancellationToken cancellationToken = default)
    {
        var card = await repository.GetOwnedCardAsync(command.UserId, command.CardId, cancellationToken)
            ?? throw new KeyNotFoundException($"Card not found: {command.CardId}");
        repository.RemoveCard(card);
        await unitOfWork.SaveChangesAsync(cancellationToken);
    }
}
