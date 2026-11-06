using FluentValidation;
using PersonalHub.Domain.Language;

namespace PersonalHub.Modules.Languages.Api.Endpoints;

public sealed class UpdateLanguageProfileRequestValidator : AbstractValidator<UpdateLanguageProfileRequest>
{
    public UpdateLanguageProfileRequestValidator()
    {
        RuleFor(x => x.CurrentLevel)
            .Must(x => LanguageLevels.All.Contains(x, StringComparer.OrdinalIgnoreCase));
    }
}
