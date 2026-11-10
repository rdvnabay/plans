using FluentValidation;

namespace PersonalHub.Modules.Courses.Application.Commands.CreateCourse;

public sealed class CreateCourseCommandValidator : AbstractValidator<CreateCourseCommand>
{
    public CreateCourseCommandValidator()
    {
        RuleFor(command => command.Name)
            .NotEmpty()
            .MaximumLength(100);

        RuleFor(command => command.Teacher)
            .MaximumLength(100);

        RuleFor(command => command.Room)
            .MaximumLength(60);

        RuleFor(command => command.Color)
            .NotEmpty()
            .MaximumLength(32);
    }
}
