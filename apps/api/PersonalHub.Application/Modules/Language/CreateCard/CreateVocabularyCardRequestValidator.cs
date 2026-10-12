using FluentValidation;
using PersonalHub.Application.Modules.Language.Contracts;

namespace PersonalHub.Application.Modules.Language.CreateCard;

public sealed class CreateVocabularyCardRequestValidator : AbstractValidator<CreateVocabularyCardRequest>
{
    public CreateVocabularyCardRequestValidator()
    {
        RuleFor(request => request.LanguageCode).NotEmpty().MaximumLength(10);
        RuleFor(request => request.Word).NotEmpty().MaximumLength(200);
        RuleFor(request => request.Meaning).NotEmpty().MaximumLength(1000);
        RuleFor(request => request.ExampleSentence).MaximumLength(2000);
        RuleFor(request => request.Phonetic).MaximumLength(100);
    }
}
