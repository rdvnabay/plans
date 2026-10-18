using FluentValidation;

namespace PersonalHub.Application.Modules.Language.Contracts;

public sealed class UpdateLanguageProfileRequestValidator : AbstractValidator<UpdateLanguageProfileRequest>
{
    private static readonly string[] Levels = ["A1", "A2", "B1", "B2", "C1", "C2", "NATIVE"];

    public UpdateLanguageProfileRequestValidator()
    {
        RuleFor(request => request.CurrentLevel).Must(level => Levels.Contains(level, StringComparer.OrdinalIgnoreCase));
    }
}
