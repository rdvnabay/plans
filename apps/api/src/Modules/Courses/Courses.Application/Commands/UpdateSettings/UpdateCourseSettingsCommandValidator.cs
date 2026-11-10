using System.Globalization;
using FluentValidation;
using PersonalHub.Modules.Courses.Domain.Courses;

namespace PersonalHub.Modules.Courses.Application.Commands.UpdateSettings;

public sealed class UpdateCourseSettingsCommandValidator : AbstractValidator<UpdateCourseSettingsCommand>
{
    public UpdateCourseSettingsCommandValidator()
    {
        RuleFor(command => command.EducationLevel)
            .Must(level => Enum.IsDefined(typeof(CourseEducationLevel), level));

        RuleFor(command => command.DayStartTime)
            .NotEmpty()
            .Must(value => TimeOnly.TryParseExact(value, "HH:mm", CultureInfo.InvariantCulture, DateTimeStyles.None, out _))
            .WithMessage("DayStartTime must be in HH:mm format.");

        RuleFor(command => command.LessonDurationMinutes)
            .InclusiveBetween(15, 180);

        RuleFor(command => command.BreakDurationMinutes)
            .InclusiveBetween(0, 60);

        RuleFor(command => command.LunchDurationMinutes)
            .InclusiveBetween(0, 120);

        RuleFor(command => command.TotalPeriods)
            .InclusiveBetween(1, 14);

        RuleFor(command => command.LunchAfterPeriod)
            .GreaterThanOrEqualTo(0)
            .LessThanOrEqualTo(command => command.TotalPeriods);
    }
}
