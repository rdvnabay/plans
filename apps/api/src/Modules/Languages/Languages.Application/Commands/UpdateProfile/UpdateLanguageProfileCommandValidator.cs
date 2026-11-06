using FluentValidation;
using PersonalHub.Domain.Language;

namespace PersonalHub.Modules.Languages.Application.Commands.UpdateProfile;

public sealed class UpdateLanguageProfileCommandValidator : AbstractValidator<UpdateLanguageProfileCommand>
{
    public UpdateLanguageProfileCommandValidator()
    {
        RuleFor(command => command.CurrentLevel)
            .Must(level => LanguageLevels.All.Contains(level, StringComparer.OrdinalIgnoreCase));
    }
}
