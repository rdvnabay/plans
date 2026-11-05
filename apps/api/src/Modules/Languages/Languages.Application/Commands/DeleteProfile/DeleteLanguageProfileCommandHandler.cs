using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Modules.Languages.Application.Abstractions;

namespace PersonalHub.Modules.Languages.Application.Commands.DeleteProfile;

/// <summary>
/// Dili öğrenme listesinden çıkarır. Pratik oturumları (çalışma geçmişi ve istatistikler) silinmez;
/// dil yeniden eklenirse geçmiş geri görünür.
/// </summary>
public sealed class DeleteLanguageProfileCommandHandler(ILanguageRepository repository, IUnitOfWork unitOfWork)
{
    public async Task HandleAsync(
        DeleteLanguageProfileCommand command,
        CancellationToken cancellationToken = default)
    {
        var profile = await repository.GetOwnedProfileAsync(
            command.UserId,
            command.LanguageCode,
            cancellationToken)
            ?? throw new UseCaseException(LanguagesErrors.LanguageProfileNotFound);

        repository.RemoveProfile(profile);
        await unitOfWork.SaveChangesAsync(cancellationToken);
    }
}
