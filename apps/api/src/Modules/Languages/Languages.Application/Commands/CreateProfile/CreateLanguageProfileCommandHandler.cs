using FluentValidation;
using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Domain.Abstractions;
using PersonalHub.Domain.Language;
using PersonalHub.Modules.Languages.Application.Abstractions;
using PersonalHub.Modules.Languages.Application.Contracts;
using PersonalHub.Modules.Languages.Application.Queries.GetProfiles;

namespace PersonalHub.Modules.Languages.Application.Commands.CreateProfile;

public sealed class CreateLanguageProfileCommandHandler(
    ILanguageRepository languageRepository,
    ILanguageProfileRepository profileRepository,
    IUnitOfWork unitOfWork,
    TimeProvider timeProvider) : ICommandHandler<CreateLanguageProfileCommand, LanguageProfileDto>
{
    public async Task<LanguageProfileDto> HandleAsync(
        CreateLanguageProfileCommand command,
        CancellationToken cancellationToken = default)
    {
        if (await languageRepository.ProfileExistsAsync(
                command.UserId,
                command.LanguageCode,
                cancellationToken))
        {
            throw new ValidationException("This language is already in your learning list.");
        }

        var profile = LanguageProfile.Create(
            Guid.CreateVersion7(),
            command.UserId,
            command.LanguageCode,
            command.LanguageName,
            command.Flag ?? "🌐",
            command.CurrentLevel,
            timeProvider.GetUtcNow().UtcDateTime);

        profileRepository.Add(profile);
        await unitOfWork.SaveChangesAsync(cancellationToken);

        return new LanguageProfileDto(
            profile.Id,
            profile.LanguageCode,
            profile.LanguageName,
            profile.Flag,
            profile.CurrentLevel,
            profile.ListeningScore,
            profile.ReadingScore,
            profile.WritingScore,
            profile.SpeakingScore,
            0,
            0,
            0);
    }
}
