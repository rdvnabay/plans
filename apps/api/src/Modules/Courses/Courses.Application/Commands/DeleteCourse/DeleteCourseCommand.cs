using PersonalHub.BuildingBlocks.Application;

namespace PersonalHub.Modules.Courses.Application.Commands.DeleteCourse;

public sealed record DeleteCourseCommand(string UserId, Guid CourseId) : ICommand;
