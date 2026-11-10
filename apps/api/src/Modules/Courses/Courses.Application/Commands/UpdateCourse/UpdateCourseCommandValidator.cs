using FluentValidation;

namespace PersonalHub.Modules.Courses.Application.Commands.UpdateCourse;

public sealed class UpdateCourseCommandValidator : AbstractValidator<UpdateCourseCommand>
{
    public UpdateCourseCommandValidator()
    {
        RuleFor(command => command.CourseId)
            .NotEmpty();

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
