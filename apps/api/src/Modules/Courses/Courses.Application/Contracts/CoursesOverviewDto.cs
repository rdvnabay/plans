namespace PersonalHub.Modules.Courses.Application.Contracts;

public sealed record CoursesOverviewDto(
    CourseSettingsDto Settings,
    IReadOnlyList<CourseDto> Courses,
    IReadOnlyList<CourseSlotDto> Slots);
