namespace PersonalHub.Modules.Courses.Application.Contracts;

public sealed record CourseDto(
    Guid Id,
    string Name,
    string? Teacher,
    string? Room,
    string Color,
    DateTime CreatedAt,
    DateTime UpdatedAt);
