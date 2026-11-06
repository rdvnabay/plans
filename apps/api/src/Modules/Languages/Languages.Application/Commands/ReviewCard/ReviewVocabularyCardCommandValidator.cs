using FluentValidation;

namespace PersonalHub.Modules.Languages.Application.Commands.ReviewCard;

public sealed class ReviewVocabularyCardCommandValidator : AbstractValidator<ReviewVocabularyCardCommand>
{
    public ReviewVocabularyCardCommandValidator()
    {
        RuleFor(command => command.Result)
            .IsInEnum();
    }
}
