using FluentValidation;

namespace PersonalHub.Modules.Languages.Application.Commands.CreateCard;

public sealed class CreateVocabularyCardCommandValidator : AbstractValidator<CreateVocabularyCardCommand>
{
    public CreateVocabularyCardCommandValidator()
    {
        RuleFor(command => command.LanguageCode)
            .NotEmpty()
            .MaximumLength(10);

        RuleFor(command => command.Word)
            .NotEmpty()
            .MaximumLength(200);

        RuleFor(command => command.Meaning)
            .NotEmpty()
            .MaximumLength(1000);

        RuleFor(command => command.ExampleSentence)
            .MaximumLength(2000);

        RuleFor(command => command.Phonetic)
            .MaximumLength(100);
    }
}
