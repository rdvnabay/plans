using FluentValidation;
using PersonalHub.Application.Modules.Language.Contracts;

namespace PersonalHub.Application.Modules.Language.CreateProfile;

public sealed class CreateLanguageProfileRequestValidator : AbstractValidator<CreateLanguageProfileRequest>
{
    private static readonly string[] Levels = ["A1", "A2", "B1", "B2", "C1", "C2", "NATIVE"];

    public CreateLanguageProfileRequestValidator()
    {
        RuleFor(request => request.LanguageCode)
            .NotEmpty()
            .Matches("^[a-zA-Z]{2,3}(-[a-zA-Z0-9]{2,8}){0,2}$")
            .MaximumLength(10);
        RuleFor(request => request.LanguageName).NotEmpty().MaximumLength(80);
        RuleFor(request => request.CurrentLevel).Must(level => Levels.Contains(level, StringComparer.OrdinalIgnoreCase));
        RuleFor(request => request.Flag).MaximumLength(10);
    }
}
