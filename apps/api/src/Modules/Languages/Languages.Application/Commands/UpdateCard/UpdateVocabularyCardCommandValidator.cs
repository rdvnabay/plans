using FluentValidation;

namespace PersonalHub.Modules.Languages.Application.Commands.UpdateCard;

public sealed class UpdateVocabularyCardCommandValidator : AbstractValidator<UpdateVocabularyCardCommand>
{
    public UpdateVocabularyCardCommandValidator()
    {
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
