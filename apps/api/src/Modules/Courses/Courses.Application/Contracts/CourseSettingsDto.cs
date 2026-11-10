using PersonalHub.Modules.Courses.Domain.Courses;

namespace PersonalHub.Modules.Courses.Application.Contracts;

public sealed record CourseSettingsDto(
    Guid Id,
    CourseEducationLevel EducationLevel,
    string DayStartTime,
    int LessonDurationMinutes,
    int BreakDurationMinutes,
    int LunchDurationMinutes,
    int LunchAfterPeriod,
    int TotalPeriods,
    DateTime UpdatedAt);
