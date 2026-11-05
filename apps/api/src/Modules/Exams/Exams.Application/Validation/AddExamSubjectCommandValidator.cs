using FluentValidation;
using PersonalHub.Modules.Exams.Application.Commands.AddSubject;

namespace PersonalHub.Modules.Exams.Application.Validation;

public sealed class AddExamSubjectCommandValidator : AbstractValidator<AddExamSubjectCommand>
{
    public AddExamSubjectCommandValidator()
    {
        RuleFor(command => command.ExamType).IsInEnum();
        RuleFor(command => command.Name).NotEmpty().MaximumLength(100);
        RuleFor(command => command.Icon).MaximumLength(50);
    }
}
