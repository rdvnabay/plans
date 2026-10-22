using PersonalHub.Application.Abstractions;
using PersonalHub.Application.Modules.Language.Abstractions;

namespace PersonalHub.Application.Modules.Language.Commands.DeleteProfile;

/// <summary>
/// Dili öğrenme listesinden çıkarır. Pratik oturumları (çalışma geçmişi ve istatistikler) silinmez;
/// dil yeniden eklenirse geçmiş geri görünür.
/// </summary>
public sealed class DeleteLanguageProfileCommandHandler(ILanguageRepository repository, IUnitOfWork unitOfWork)
{
    public async Task HandleAsync(DeleteLanguageProfileCommand command, CancellationToken cancellationToken = default)
    {
        var profile = await repository.GetOwnedProfileAsync(command.UserId, command.LanguageCode, cancellationToken)
            ?? throw new KeyNotFoundException($"Language profile not found: {command.LanguageCode}");
        repository.RemoveProfile(profile);
        await unitOfWork.SaveChangesAsync(cancellationToken);
    }
}
