namespace PersonalHub.Modules.Courses.Domain.Courses;

internal readonly record struct CourseSlotTiming(
    TimeOnly StartTime,
    TimeOnly EndTime,
    int BreakDurationMinutes,
    bool IsLunchBreakAfter);
