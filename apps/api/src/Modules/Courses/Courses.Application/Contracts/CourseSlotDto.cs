namespace PersonalHub.Modules.Courses.Application.Contracts;

public sealed record CourseSlotDto(
    Guid Id,
    Guid CourseId,
    string CourseName,
    string? Teacher,
    string? Room,
    string Color,
    int DayOfWeek,
    int PeriodIndex,
    string StartTime,
    string EndTime,
    int BreakDurationMinutes,
    bool IsLunchBreakAfter,
    DateTime UpdatedAt);
