using FluentValidation;
using PersonalHub.Domain.Language;

namespace PersonalHub.Modules.Languages.Api.Endpoints;

public sealed class CreateLanguageProfileRequestValidator : AbstractValidator<CreateLanguageProfileRequest>
{
    public CreateLanguageProfileRequestValidator()
    {
        RuleFor(x => x.LanguageCode)
            .NotEmpty()
            .Matches("^[a-zA-Z]{2,3}(-[a-zA-Z0-9]{2,8}){0,2}$")
            .MaximumLength(10);

        RuleFor(x => x.LanguageName)
            .NotEmpty()
            .MaximumLength(80);

        RuleFor(x => x.CurrentLevel)
            .Must(x => LanguageLevels.All.Contains(x, StringComparer.OrdinalIgnoreCase));

        RuleFor(x => x.Flag)
            .MaximumLength(10);
    }
}
