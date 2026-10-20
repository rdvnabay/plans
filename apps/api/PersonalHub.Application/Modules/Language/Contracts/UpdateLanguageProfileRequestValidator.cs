using FluentValidation;
using PersonalHub.Domain.Language;

namespace PersonalHub.Application.Modules.Language.Contracts;

public sealed class UpdateLanguageProfileRequestValidator : AbstractValidator<UpdateLanguageProfileRequest>
{
    public UpdateLanguageProfileRequestValidator()
    {
        RuleFor(request => request.CurrentLevel).Must(level => LanguageLevels.All.Contains(level, StringComparer.OrdinalIgnoreCase));
    }
}
