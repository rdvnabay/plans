using FluentValidation;
using PersonalHub.Modules.Exams.Application.Validation;

namespace PersonalHub.Modules.Exams.Application.Commands.CreateMockExam;

public sealed class CreateMockExamCommandValidator : AbstractValidator<CreateMockExamCommand>
{
    public CreateMockExamCommandValidator(TimeProvider timeProvider)
    {
        RuleFor(command => command.UserId).NotEmpty();
        RuleFor(command => command.Request)
            .NotNull()
            .SetValidator(new CreateMockExamInputValidator(timeProvider));
    }
}
