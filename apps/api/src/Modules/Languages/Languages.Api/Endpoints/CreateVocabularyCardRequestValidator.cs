using FluentValidation;

namespace PersonalHub.Modules.Languages.Api.Endpoints;

public sealed class CreateVocabularyCardRequestValidator : AbstractValidator<CreateVocabularyCardRequest>
{
    public CreateVocabularyCardRequestValidator()
    {
        RuleFor(x => x.LanguageCode)
            .NotEmpty()
            .MaximumLength(10);

        RuleFor(x => x.Word)
            .NotEmpty()
            .MaximumLength(200);

        RuleFor(x => x.Meaning)
            .NotEmpty()
            .MaximumLength(1000);

        RuleFor(x => x.ExampleSentence)
            .MaximumLength(2000);

        RuleFor(x => x.Phonetic)
            .MaximumLength(100);
    }
}
