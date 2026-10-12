using FluentValidation;
using PersonalHub.Application.Modules.Language.Contracts;

namespace PersonalHub.Application.Modules.Language.UpdateCard;

public sealed class UpdateVocabularyCardRequestValidator : AbstractValidator<UpdateVocabularyCardRequest>
{
    public UpdateVocabularyCardRequestValidator()
    {
        RuleFor(request => request.Word).NotEmpty().MaximumLength(200);
        RuleFor(request => request.Meaning).NotEmpty().MaximumLength(1000);
        RuleFor(request => request.ExampleSentence).MaximumLength(2000);
        RuleFor(request => request.Phonetic).MaximumLength(100);
    }
}
