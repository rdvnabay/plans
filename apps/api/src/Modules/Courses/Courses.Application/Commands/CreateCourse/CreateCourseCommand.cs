using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Courses.Application.Contracts;

namespace PersonalHub.Modules.Courses.Application.Commands.CreateCourse;

public sealed record CreateCourseCommand(
    string UserId,
    string Name,
    string? Teacher,
    string? Room,
    string Color) : ICommand<CourseDto>;
