using FluentValidation;
using PersonalHub.Modules.Exams.Application.Commands.UpdateSubject;

namespace PersonalHub.Modules.Exams.Application.Validation;

public sealed class UpdateExamSubjectCommandValidator : AbstractValidator<UpdateExamSubjectCommand>
{
    public UpdateExamSubjectCommandValidator()
    {
        RuleFor(command => command.SubjectId).NotEmpty();
        RuleFor(command => command.Name).NotEmpty().MaximumLength(100);
        RuleFor(command => command.Icon).MaximumLength(50);
    }
}
