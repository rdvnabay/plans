using FluentValidation;
using PersonalHub.Domain.Language;

namespace PersonalHub.Modules.Languages.Api.Contracts;

public sealed class UpdateLanguageProfileRequestValidator : AbstractValidator<UpdateLanguageProfileRequest>
{
    public UpdateLanguageProfileRequestValidator()
    {
        RuleFor(request => request.CurrentLevel).Must(level => LanguageLevels.All.Contains(level, StringComparer.OrdinalIgnoreCase));
    }
}
