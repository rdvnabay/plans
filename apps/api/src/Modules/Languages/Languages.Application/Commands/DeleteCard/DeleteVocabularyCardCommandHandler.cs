using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Domain.Abstractions;

namespace PersonalHub.Modules.Languages.Application.Commands.DeleteCard;

internal sealed class DeleteVocabularyCardCommandHandler : ICommandHandler<DeleteVocabularyCardCommand>
{
    private readonly IVocabularyCardRepository _repository;
    private readonly IUnitOfWork _unitOfWork;

    public DeleteVocabularyCardCommandHandler(
        IVocabularyCardRepository repository,
        IUnitOfWork unitOfWork)
    {
        _repository = repository;
        _unitOfWork = unitOfWork;
    }

    public async Task HandleAsync(
        DeleteVocabularyCardCommand command,
        CancellationToken cancellationToken = default)
    {
        var card = await _repository.GetTrackedByIdAsync(command.UserId, command.CardId, cancellationToken)
            ?? throw new UseCaseException(LanguagesErrors.VocabularyCardNotFound);

        _repository.Remove(card);
        await _unitOfWork.SaveChangesAsync(cancellationToken);
    }
}
