namespace PersonalHub.Modules.Courses.Domain.Courses;

internal sealed record CourseDetails(
    string Name,
    string? Teacher,
    string? Room,
    string Color);
