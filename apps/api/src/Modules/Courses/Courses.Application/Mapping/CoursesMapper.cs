using System.Globalization;
using PersonalHub.Modules.Courses.Application.Contracts;
using PersonalHub.Modules.Courses.Domain.Courses;

namespace PersonalHub.Modules.Courses.Application.Mapping;

internal static class CoursesMapper
{
    internal static CourseDto ToDto(Course course) => new(
        course.Id.Value,
        course.Name,
        course.Teacher,
        course.Room,
        course.Color,
        course.CreatedAt,
        course.UpdatedAt);

    internal static CourseSettingsDto ToDto(CourseSettings settings) => new(
        settings.Id.Value,
        settings.EducationLevel,
        settings.DayStartTime.ToString("HH:mm", CultureInfo.InvariantCulture),
        settings.LessonDurationMinutes,
        settings.BreakDurationMinutes,
        settings.LunchDurationMinutes,
        settings.LunchAfterPeriod,
        settings.TotalPeriods,
        settings.UpdatedAt);

    internal static CourseSlotDto ToDto(CourseSlot slot, Course course) => new(
        slot.Id.Value,
        course.Id.Value,
        course.Name,
        course.Teacher,
        course.Room,
        course.Color,
        slot.DayOfWeek,
        slot.PeriodIndex,
        slot.StartTime.ToString("HH:mm", CultureInfo.InvariantCulture),
        slot.EndTime.ToString("HH:mm", CultureInfo.InvariantCulture),
        slot.BreakDurationMinutes,
        slot.IsLunchBreakAfter,
        slot.UpdatedAt);
}
