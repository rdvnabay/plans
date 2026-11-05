using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Modules.Languages.Application.Abstractions;
using PersonalHub.Modules.Languages.Application.Contracts;

namespace PersonalHub.Modules.Languages.Application.Commands.UpdateProfile;

/// <summary>Dilin seviyesini günceller (ör. A2 → B1).</summary>
public sealed class UpdateLanguageProfileCommandHandler(
    ILanguageRepository repository,
    IUnitOfWork unitOfWork,
    TimeProvider timeProvider)
{
    public async Task<UpdatedLanguageProfileDto> HandleAsync(
        UpdateLanguageProfileCommand command,
        CancellationToken cancellationToken = default)
    {
        var profile = await repository.GetOwnedProfileAsync(
            command.UserId,
            command.LanguageCode,
            cancellationToken)
            ?? throw new UseCaseException(LanguagesErrors.LanguageProfileNotFound);

        profile.ChangeLevel(command.CurrentLevel, timeProvider.GetUtcNow().UtcDateTime);

        await unitOfWork.SaveChangesAsync(cancellationToken);
        return new UpdatedLanguageProfileDto(profile.LanguageCode, profile.CurrentLevel);
    }
}
