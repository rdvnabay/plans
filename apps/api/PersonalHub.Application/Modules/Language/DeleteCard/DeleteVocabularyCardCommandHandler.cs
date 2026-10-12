namespace PersonalHub.Application.Modules.Language.DeleteCard;

public sealed class DeleteVocabularyCardCommandHandler(ILanguageRepository repository)
{
    public async Task HandleAsync(
        DeleteVocabularyCardCommand command,
        CancellationToken cancellationToken = default)
    {
        var card = await repository.GetOwnedCardAsync(command.UserId, command.CardId, cancellationToken)
            ?? throw new KeyNotFoundException($"Card not found: {command.CardId}");
        await repository.DeleteCardAsync(card, cancellationToken);
    }
}
