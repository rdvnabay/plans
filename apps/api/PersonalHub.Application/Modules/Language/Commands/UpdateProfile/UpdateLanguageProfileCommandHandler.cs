using PersonalHub.Application.Abstractions;
using PersonalHub.Application.Modules.Language.Abstractions;
using PersonalHub.Application.Modules.Language.Contracts;

namespace PersonalHub.Application.Modules.Language.Commands.UpdateProfile;

/// <summary>Dilin seviyesini günceller (ör. A2 → B1).</summary>
public sealed class UpdateLanguageProfileCommandHandler(ILanguageRepository repository, IUnitOfWork unitOfWork, TimeProvider timeProvider)
{
    public async Task<UpdatedLanguageProfileDto> HandleAsync(UpdateLanguageProfileCommand command, CancellationToken cancellationToken = default)
    {
        var profile = await repository.GetOwnedProfileAsync(command.UserId, command.LanguageCode, cancellationToken)
            ?? throw new KeyNotFoundException($"Language profile not found: {command.LanguageCode}");
        profile.ChangeLevel(command.Request.CurrentLevel, timeProvider.GetUtcNow().UtcDateTime);
        await unitOfWork.SaveChangesAsync(cancellationToken);
        return new UpdatedLanguageProfileDto(profile.LanguageCode, profile.CurrentLevel);
    }
}
