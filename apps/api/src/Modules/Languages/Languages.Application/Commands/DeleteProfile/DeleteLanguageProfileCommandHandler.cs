using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Domain.Abstractions;
using PersonalHub.Modules.Languages.Application.Abstractions;

namespace PersonalHub.Modules.Languages.Application.Commands.DeleteProfile;

/// <summary>
/// Dili öğrenme listesinden çıkarır. Pratik oturumları (çalışma geçmişi ve istatistikler) silinmez;
/// dil yeniden eklenirse geçmiş geri görünür.
/// </summary>
internal sealed class DeleteLanguageProfileCommandHandler(
    ILanguageProfileRepository repository,
    ILanguagesUnitOfWork unitOfWork) : ICommandHandler<DeleteLanguageProfileCommand>
{
    public async Task HandleAsync(
        DeleteLanguageProfileCommand command,
        CancellationToken cancellationToken = default)
    {
        var profile = await repository.GetTrackedByOwnerAsync(
            command.UserId,
            command.LanguageCode,
            cancellationToken)
            ?? throw new UseCaseException(LanguagesErrors.LanguageProfileNotFound);

        repository.Remove(profile);
        await unitOfWork.SaveChangesAsync(cancellationToken);
    }
}
