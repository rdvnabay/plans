namespace PersonalHub.Application.Modules.Language.DeleteProfile;

public sealed record DeleteLanguageProfileCommand(string UserId, string LanguageCode);

/// <summary>
/// Dili öğrenme listesinden çıkarır. Pratik oturumları (çalışma geçmişi ve istatistikler) silinmez;
/// dil yeniden eklenirse geçmiş geri görünür.
/// </summary>
public sealed class DeleteLanguageProfileCommandHandler(ILanguageRepository repository)
{
    public async Task HandleAsync(DeleteLanguageProfileCommand command, CancellationToken cancellationToken = default)
    {
        var profile = await repository.GetOwnedProfileAsync(command.UserId, command.LanguageCode, cancellationToken)
            ?? throw new KeyNotFoundException($"Language profile not found: {command.LanguageCode}");
        await repository.DeleteProfileAsync(profile, cancellationToken);
    }
}
