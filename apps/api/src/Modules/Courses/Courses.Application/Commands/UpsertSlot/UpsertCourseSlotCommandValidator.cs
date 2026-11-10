using FluentValidation;

namespace PersonalHub.Modules.Courses.Application.Commands.UpsertSlot;

public sealed class UpsertCourseSlotCommandValidator : AbstractValidator<UpsertCourseSlotCommand>
{
    public UpsertCourseSlotCommandValidator()
    {
        RuleFor(command => command.CourseId)
            .NotEmpty();

        RuleFor(command => command.DayOfWeek)
            .InclusiveBetween(0, 6);

        RuleFor(command => command.PeriodIndex)
            .InclusiveBetween(1, 14);
    }
}
