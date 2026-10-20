using FluentValidation;
using PersonalHub.Domain.Language;

namespace PersonalHub.Application.Modules.Language.Contracts;

public sealed class CreateLanguageProfileRequestValidator : AbstractValidator<CreateLanguageProfileRequest>
{
    public CreateLanguageProfileRequestValidator()
    {
        RuleFor(request => request.LanguageCode)
            .NotEmpty()
            .Matches("^[a-zA-Z]{2,3}(-[a-zA-Z0-9]{2,8}){0,2}$")
            .MaximumLength(10);
        RuleFor(request => request.LanguageName).NotEmpty().MaximumLength(80);
        RuleFor(request => request.CurrentLevel).Must(level => LanguageLevels.All.Contains(level, StringComparer.OrdinalIgnoreCase));
        RuleFor(request => request.Flag).MaximumLength(10);
    }
}
