using FluentValidation;

namespace PersonalHub.Application.Modules.Language.UpdateProfile;

public sealed record UpdateLanguageProfileRequest(string CurrentLevel);

public sealed record UpdateLanguageProfileCommand(string UserId, string LanguageCode, UpdateLanguageProfileRequest Request);

public sealed record UpdatedLanguageProfileDto(string LanguageCode, string CurrentLevel);

public sealed class UpdateLanguageProfileRequestValidator : AbstractValidator<UpdateLanguageProfileRequest>
{
    private static readonly string[] Levels = ["A1", "A2", "B1", "B2", "C1", "C2", "NATIVE"];

    public UpdateLanguageProfileRequestValidator()
    {
        RuleFor(request => request.CurrentLevel).Must(level => Levels.Contains(level, StringComparer.OrdinalIgnoreCase));
    }
}

/// <summary>Dilin seviyesini günceller (ör. A2 → B1).</summary>
public sealed class UpdateLanguageProfileCommandHandler(ILanguageRepository repository, TimeProvider timeProvider)
{
    public async Task<UpdatedLanguageProfileDto> HandleAsync(UpdateLanguageProfileCommand command, CancellationToken cancellationToken = default)
    {
        var profile = await repository.GetOwnedProfileAsync(command.UserId, command.LanguageCode, cancellationToken)
            ?? throw new KeyNotFoundException($"Language profile not found: {command.LanguageCode}");
        profile.ChangeLevel(command.Request.CurrentLevel, timeProvider.GetUtcNow().UtcDateTime);
        await repository.SaveChangesAsync(cancellationToken);
        return new UpdatedLanguageProfileDto(profile.LanguageCode, profile.CurrentLevel);
    }
}
