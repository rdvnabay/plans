namespace PersonalHub.Modules.Courses.Domain.Courses;

internal sealed record CourseSettingsDetails(
    CourseEducationLevel EducationLevel,
    TimeOnly DayStartTime,
    int LessonDurationMinutes,
    int BreakDurationMinutes,
    int LunchDurationMinutes,
    int LunchAfterPeriod,
    int TotalPeriods);
