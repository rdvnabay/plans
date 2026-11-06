using FluentValidation;
using PersonalHub.Domain.Language;

namespace PersonalHub.Modules.Languages.Application.Commands.CreateProfile;

public sealed class CreateLanguageProfileCommandValidator : AbstractValidator<CreateLanguageProfileCommand>
{
    public CreateLanguageProfileCommandValidator()
    {
        RuleFor(command => command.LanguageCode)
            .NotEmpty()
            .Matches("^[a-zA-Z]{2,3}(-[a-zA-Z0-9]{2,8}){0,2}$")
            .MaximumLength(10);

        RuleFor(command => command.LanguageName)
            .NotEmpty()
            .MaximumLength(80);

        RuleFor(command => command.CurrentLevel)
            .Must(level => LanguageLevels.All.Contains(level, StringComparer.OrdinalIgnoreCase));

        RuleFor(command => command.Flag)
            .MaximumLength(10);
    }
}
