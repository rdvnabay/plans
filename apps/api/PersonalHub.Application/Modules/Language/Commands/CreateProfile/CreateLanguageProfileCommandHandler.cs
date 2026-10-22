using FluentValidation;
using PersonalHub.Application.Abstractions;
using PersonalHub.Application.Modules.Language.Abstractions;
using PersonalHub.Application.Modules.Language.Contracts;
using PersonalHub.Application.Modules.Language.Queries.GetProfiles;
using PersonalHub.Domain.Language;

namespace PersonalHub.Application.Modules.Language.Commands.CreateProfile;

public sealed class CreateLanguageProfileCommandHandler(
    ILanguageRepository repository,
    IUnitOfWork unitOfWork,
    TimeProvider timeProvider)
{
    public async Task<LanguageProfileDto> HandleAsync(
        CreateLanguageProfileCommand command,
        CancellationToken cancellationToken = default)
    {
        var request = command.Request;
        if (await repository.ProfileExistsAsync(command.UserId, request.LanguageCode, cancellationToken))
            throw new ValidationException("This language is already in your learning list.");

        var profile = LanguageProfile.Create(
            command.UserId,
            request.LanguageCode,
            request.LanguageName,
            request.Flag ?? "🌐",
            request.CurrentLevel,
            timeProvider.GetUtcNow().UtcDateTime);
        repository.AddProfile(profile);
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
