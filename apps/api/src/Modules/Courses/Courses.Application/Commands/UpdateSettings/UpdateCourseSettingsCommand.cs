using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Courses.Application.Contracts;

namespace PersonalHub.Modules.Courses.Application.Commands.UpdateSettings;

public sealed record UpdateCourseSettingsCommand(
    string UserId,
    int EducationLevel,
    string DayStartTime,
    int LessonDurationMinutes,
    int BreakDurationMinutes,
    int LunchDurationMinutes,
    int LunchAfterPeriod,
    int TotalPeriods) : ICommand<CourseSettingsDto>;
