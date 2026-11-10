using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Courses.Application.Contracts;

namespace PersonalHub.Modules.Courses.Application.Commands.UpdateCourse;

public sealed record UpdateCourseCommand(
    string UserId,
    Guid CourseId,
    string Name,
    string? Teacher,
    string? Room,
    string Color) : ICommand<CourseDto>;
